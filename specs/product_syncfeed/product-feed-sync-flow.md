# Product Feed Sync Flow

## 1. Tổng quan hệ thống Feed Sync

### 1.1. Mục đích

Hệ thống Product Feed Sync có nhiệm vụ tạo các file feed (CSV, JSON, TXT) chứa thông tin sản phẩm của từng shop, upload lên S3, phục vụ cho việc đồng bộ với các kênh bán hàng (Google MC, Facebook, Klaviyo, ...).

### 1.2. Các thành phần chính

| Thành phần | Ngôn ngữ | Vai trò |
|----|----|----|
| **Scheduler** (`product_feeds.py`) | Python/Celery | Quét DB, chọn feeds cần sync, publish message lên RabbitMQ |
| **Consumer** (`sync_feed_consumer.go`) | Go | Nhận message, lấy dữ liệu products, tạo file feed, upload S3 |
| **ProcessorManager** | Go | Quản lý đồng thời nhiều feed processors, Redis locking |
| **ProductFeedProcessor** | Go | Xử lý từng feed: transform product → file data → upload S3 |
| **CsvUploader** | Go | Upload CSV/TXT qua S3 Multipart Upload (streaming) |
| **JsonUploader** | Go | Ghi JSON ra local file, rồi upload lên S3 |

### 1.3. Infrastructure

* **Message Queue:** RabbitMQ
  * Exchange: `product_feeds_v2`
  * Routing keys: `sync_feed`, `sync_feed_kindness`, `sync_feed_manual`
  * Queues: `QueueProductFeedV2`, `QueueProductFeedKindnessV2`, `QueueProductFeedV2Manual`
* **Storage:** AWS S3 (bucket: `sbase-feeds`)
* **Database:** MySQL (table: `sb_product_feeds`, `sb_sales_channel_feeds`, `shops`)
* **Cache:** Redis (message dedup, processing lock)
* **Search:** Elasticsearch (query products by collection)


---

## 2. Luồng Sync Feed chi tiết

### 2.1. Flow Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                           PRODUCT FEED SYNC FLOW                                    │
└─────────────────────────────────────────────────────────────────────────────────────┘

  ┌──────────────┐     ┌──────────────┐     ┌──────────────────┐     ┌─────────────┐
  │   Celery     │     │  RabbitMQ    │     │  Go Consumer     │     │    AWS S3   │
  │   Scheduler  │────▶│  Exchange    │────▶│  sync_feed_      │────▶│  sbase-feeds│
  │   (Python)   │     │  product_    │     │  consumer        │     │  bucket     │
  │              │     │  feeds_v2    │     │                  │     │             │
  └──────────────┘     └──────────────┘     └──────────────────┘     └─────────────┘
         │                                          │                        │
         │                                          │                        │
    ┌────▼────┐                               ┌─────▼─────┐           ┌──────▼──────┐
    │  MySQL  │                               │  MySQL    │           │  CDN/Nginx  │
    │  Scan   │                               │  Update   │           │  Serve feed │
    │  feeds  │                               │  feed     │           │  to customer│
    └─────────┘                               │ status    │           └─────────────┘
                                              └───────────┘
```

### 2.2. Step-by-step Flow

#### Step 1: Scheduler quét feeds (Python)

**File:** `sbase/product/services/product_feeds.py`

```
Celery cron (mỗi giờ)
  → ScanProductFeed.handle_product_feeds()
    → Lấy tất cả sb_sales_channel_feeds từ DB
    → Tính cycle/mod cho mỗi sales channel dựa trên cron schedule
    → Quét toàn bộ sb_product_feeds (pagination bằng since_id, limit=250)
    → Với mỗi feed, check: feed.shop_id % cycle == mod (phân tải theo thời gian)
    → Group feeds theo shop_id
    → Publish message lên RabbitMQ (chunk 20 feed_ids/message)
```

**Message format:**

```json
{
  "shop_id": 12345,
  "feed_ids": [1, 2, 3, ...],
  "force": false
}
```

#### Step 2: Consumer nhận message (Go)

**File:** `go/app/product/consumer/sync_feed_consumer/sync_feed_consumer.go`

```
Consumer nhận message từ RabbitMQ
  → Check shop status: shop.Status != "active" → DROP
  → isShopDisabledFromV2(): Check feature flag → DROP nếu disabled
  → isFeedShippingEnabled(): Check feature switch → Route to old exchange nếu enabled
  → getFeedData(): Query feeds từ DB
  → isProdGetByCollection(): Nếu feeds có collection_ids → split thành single-feed messages
  → CheckMessageProcessing(): Redis lock → DROP nếu đang processing
```

#### Step 3: Khởi tạo Processors

```
Với mỗi feed:
  → InitProductFeedProcessor():
    → Parse FieldsMapping từ sb_sales_channel_feeds
    → Parse SyncMethodSettings (file type, limits)
    → Nếu shop unpublished (domain == public_domain): limit MaxUnpublishedShopRecords
    → GetFeedFileHelper(): Chọn CSV hoặc JSON uploader
  → AddProcessor() vào ProcessorManager
  → ProcessorManager.Start(): Khởi chạy goroutine cho mỗi processor
```

#### Step 4: Lấy dữ liệu Products

```
Loop pagination (limit = 100, order by id ASC):
  → Query sb_products WHERE published = true AND shop_id = ?
  → Nếu có collection filter: query product IDs từ Elasticsearch trước
  → Với mỗi batch products, lấy related data (parallel):
    - Variants (có optimize cho POD products)
    - Images
    - Options
    - OptionSets
    - Collections
    - POD Legacy IDs
  → feedProcessorManager.AddProductData(): Đẩy vào channel của processor
```

#### Step 5: Processor xử lý từng product

**File:** `product_feed_processor.go`

```
ProductFeedProcessor.Process() - goroutine nhận data từ channel:
  → isMatchCollections(): Filter product theo collections_ids của feed
  → TransformProductToRssItems(): Chuyển product data → RSS items
  → Với mỗi item:
    → getCurrentFileName(): Tính S3 path (feeds/{shop_id}/{handle}.{ext})
    → ToFileData(): Chuyển RSS item → file data (CSV row hoặc JSON object)
    → WriteFeedData(): Ghi data vào uploader
    → Nếu reachedLimit(): completeFile() → tạo file mới
```

#### Step 6: Upload lên S3

**CSV (CsvUploader):** S3 Multipart Upload (streaming)

```
WriteFeedData() → Buffer CSV rows
  → Khi buffer >= MaxPartSize: UploadPart()
  → Complete(): CompleteMultipartUpload()
```

**JSON (JsonUploader):** Local file → S3 Upload

```
WriteFeedData() → Ghi vào buffer → flush vào local file
  → Complete():
    → Đóng JSON array: "]"
    → Upload local file lên S3 (goroutine với retry)
    → Xóa local temp file
```

#### Step 7: Update Database

**File:** `product_feed_processor.go` - `completeUploadFeed()`

```go

updateMap := map[string]interface{}{
    "status":        "ready",
    "link":          linkStr,    
    "is_s3_file":    true,
    "total_item":    p.totalItems,
    "total_product": p.totalProducts,
}
```

**Link format trong DB:**

```json
{
  "base_url": "https://assets.shopbase.com",
  "files": [
    "feeds/12345/google_shopping.txt?ts=1710288000",
    "feeds/12345/google_shopping_002_.txt?ts=1710288000"
  ],
  "created_at": 1710288000
}
```


---

## 3. Kiến trúc hệ thống

### 3.1. Consumer Types

| Consumer | Queue | Exchange/Routing | Mục đích |
|----|----|----|----|
| ProductFeedsConsumer | `QueueProductFeedV2` | `product_feeds_v2 / sync_feed` | Xử lý feed tự động (scheduled) |
| ProductFeedsKindnessConsumer | `QueueProductFeedKindnessV2` | `product_feeds_v2 / sync_feed_kindness` | Queue riêng cho test shops |
| ProductFeedConsumerForManualSync | `QueueProductFeedV2Manual` | `product_feeds_v2 / sync_feed_manual` | Xử lý sync thủ công từ dashboard |

### 3.2. Upload Strategies

| Strategy | File Type | Phương thức | Đặc điểm |
|----|----|----|----|
| **CsvUploader** | CSV/TXT | S3 Multipart Upload | Stream trực tiếp, không dùng local disk |
| **JsonUploader** | JSON | Local file → S3 Upload | Cần local disk, upload toàn bộ file 1 lần |

### 3.3. Scheduling Mechanism

Scheduler sử dụng **modulo-based distribution** để phân tải:

```python
# Mỗi sales channel có cron schedule riêng
# VD: Google Shopping: "0 */6 * * *" (mỗi 6 giờ)
# interval = 6 * 3600 = 21600s
# cycle = 21600 / 3600 = 6

# Mỗi giờ chỉ 1/6 shops được sync:
feed.shop_id % cycle == mod
```


---

## 4. S3 Storage Structure

### 4.1. File Path Pattern

```
sbase-feeds/
  feeds/
    {shop_id}/
      {handle}.{ext}              # File đầu tiên
      {handle}_002_.{ext}         # File thứ 2 (nếu vượt limit)
      {handle}_003_.{ext}         # File thứ 3
      ...
```

**Ví dụ:**

```
feeds/12345/google_shopping.txt

feeds/12345/google_shopping_002_.txt

feeds/12345/facebook_catalog.json

feeds/67890/bing_shopping.txt
```

### 4.2. File được serve qua CDN

URL public: `https://assets.shopbase.com/feeds/{shop_id}/{handle}.{ext}?ts={timestamp}`

* `ts` parameter: timestamp lúc upload, dùng để bust CDN cache
* File có ACL `public-read`

### 4.3. Lưu ý quan trọng

* **Khi sync lại, file cũ bị OVERWRITE** (cùng key path trên S3)
* S3 `Last Modified` = lần cuối file được upload/overwrite
* **NHƯNG** nếu feed không bao giờ được sync lại → file cũ vẫn nằm trên S3 mãi mãi


---

## 5. Vấn đề: Feeds không còn sử dụng nhưng vẫn tồn tại trên S3

### 5.1. Nguyên nhân gốc rễ

Có nhiều lý do khiến một feed không bao giờ được sync lại, nhưng file S3 vẫn tồn tại:

#### Nguyên nhân 1: Shop đã deleted/closed/cleaned

* Consumer check `shop.Status != "active"` → DROP message
* **Nhưng file S3 cũ không bị xóa**

#### Nguyên nhân 2: Shop unpublished (domain == public_domain)

* Shop chưa public
* Feed vẫn tồn tại trong DB nhưng không ai sử dụng

#### Nguyên nhân 3: Feature flag `sync_feed_enabled = false`

**File:** `sync_feed_consumer.go` - `isShopDisabledFromV2()`

```go

func (h *SyncProductFeedHandler) isShopDisabledFromV2(shopId int32) bool {
    enabled := viper.GetBool("sync_feed_consumer.sync_feed_enabled")
    if enabled {
        return false
    }
    // Nếu global flag disabled, chỉ test shops mới được sync
    for _, testShopId := range viper.GetIntSlice("sync_feed_consumer.test_shops_ids") {
        if int32(testShopId) == shopId {
            return false
        }
    }
    return true  // Tất cả shops khác bị DROP
}
```

→ Nếu `sync_feed_enabled = false`: **chỉ có shops trong whitelist** được sync, tất cả shops khác bị bỏ qua.

#### Nguyên nhân 4: Feature switch `sync_feed_multiple_country_apr_2022`

**File:** `sync_feed_consumer.go` - `isFeedShippingEnabled()`

* Nếu feature switch này enabled → message được route sang exchange `product_feeds` (flow cũ)
* Nếu exchange cũ không có consumer → message bị lost

#### Nguyên nhân 5: Không có sales_channel mapping

**File:** `sync_feed_consumer.go` - `InitSyncFeedHandler()`

```go

scToSettings := make(map[string]*models.SbSalesChannelFeed)
for _, scFeed := range scFeeds {
    scToSettings[scFeed.Code] = scFeed
}
```

Nếu `feed.SalesChannel` không có trong `sb_sales_channel_feeds` → `saleChannelFeeds[feed.SalesChannel]` = nil → processor không được tạo → feed bị skip forever.

#### Nguyên nhân 6: Scheduler bug - chỉ publish 20 feeds đầu tiên

**File:** `product_feeds.py` - `publish_to_gen_feed()`

```python

def publish_to_gen_feed(self, feed_ids: List[int], shop_id: int):
    for feed_chunk in list(chunk_slice(feed_ids, 20)):
        payload = json.dumps({
            "shop_id": shop_id,
            "feed_ids": feed_chunk,
            "force": False
        })
        retry_function(self.publish_to_queue, "publish message to queue feed_v2", payload)
        return  
```

→ Nếu shop có > 20 feeds, chỉ 20 feeds đầu tiên được publish.

### 5.2. Tóm tắt: Toàn bộ điều kiện để feed được sync thành công lên S3

Để 1 feed được sync thành công, phải thỏa MÃN TẤT CẢ các điều kiện sau:

| # | Điều kiện | Kiểm tra ở đâu |
|----|----|----|
| 1 | `sb_sales_channel_feeds` có record với `sync_method = 'file'` cho sales_channel | Scheduler |
| 2 | Feed thỏa `shop_id % cycle == mod` (đến lượt sync) | Scheduler |
| 3 | Message được publish thành công lên RabbitMQ | Scheduler |
| 4 | `shop.status == 'active'` | Consumer |
| 5 | `sync_feed_consumer.sync_feed_enabled = true` HOẶC shop trong `test_shops_ids` | Consumer |
| 6 | Feature switch `sync_feed_multiple_country_apr_2022` KHÔNG enabled cho shop | Consumer |
| 7 | Feed tồn tại trong DB | Consumer |
| 8 | Redis lock chưa bị chiếm (CheckMessageProcessing) | Consumer |
| 9 | `saleChannelFeeds[feed.SalesChannel]` != nil | Consumer |
| 10 | `FieldsMapping` và `SyncMethodSettings` parse thành công | Processor Init |
| 11 | Shop có ít nhất 1 product với `published = true` | Consumer |
| 12 | Product match `collections_ids` (nếu feed có filter) | Processor |
| 13 | S3 upload thành công | Uploader |


---

## 6. Tại sao KHÔNG thể chỉ dùng S3 Last Modified để set Lifecycle

### 6.1. Giải thích chi tiết

#### Vấn đề 1: S3 Last Modified chỉ reflect lần cuối file được UPLOAD, không phải lần cuối được SỬ DỤNG

```
S3 Object: feeds/12345/google_shopping.txt

Last Modified: 2024-01-15 (upload cách đây 2 năm)

→ Có thể khách hàng vẫn đang dùng URL này cho Google Merchant Center
→ Google vẫn fetch file này hàng ngày
→ Nếu xóa → khách hàng mất toàn bộ Google Shopping listings
```

#### Vấn đề 2: Feed không sync ≠ Feed không sử dụng

Một feed có thể không được sync (do bugs ở trên) nhưng:

* Khách hàng đã submit URL feed cho Google/Facebook
* Google/Facebook vẫn đang fetch file này đều đặn
* Nội dung file có thể đã cũ nhưng vẫn đang hoạt động

### 6.2. Kết luận

**KHÔNG THỂ đơn giản set S3 Lifecycle rule kiểu:**

```
"Xóa tất cả files trong feeds/ prefix có Last Modified > X ngày"
```

**PHẢI dùng DB approach:** Query database để xác định chính xác feeds nào không còn sử dụng, rồi mới xóa files tương ứng trên S3.


---


---

## 7. Đề xuất giải pháp S3 Lifecycle

### 7.1. Approach: DB-driven Cleanup (Recommended)

Vì S3 không biết feed nào đang được sử dụng, approach duy nhất an toàn là:


1. **Query DB** để xác định feeds cần xóa (dùng SQL ở Section 7)
2. **Extract S3 file paths** từ field `link` trong `sb_product_feeds`
3. **Delete S3 objects** tương ứng
4. **Update DB**: set `is_s3_file = 0`, `link = NULL`

### 7.2. Implementation 

#### Solution : Scheduled Cleanup Script (Đơn giản nhất)

```
[Cron Job] → [Python Script] → [Query DB] → [Delete S3] → [Update DB]
```

* Chạy weekly/monthly
* Script Python query DB, lấy danh sách S3 paths cần xóa
* Batch delete S3 objects
* Update DB records


**Ưu điểm:** Đơn giản, dễ kiểm soát, có thể dry-run\n**Nhược điểm:** Phải maintain script + schedule


---

## Appendix

### A. Database Tables

| Table | Mô tả |
|----|----|
| `sb_product_feeds` | Feed records (link S3, status, shop_id, sales_channel) |
| `sb_sales_channel_feeds` | Config cho mỗi sales channel (cron, field mapping, sync method) |
| `shops` | Shop info (status, domain, public_domain) |
| `sb_products` | Products (published, shop_id, updated_at) |

### B. Config Keys

| Config | Mô tả | Ảnh hưởng |
|----|----|----|
| `sync_feed_consumer.sync_feed_enabled` | Global flag enable/disable sync | Nếu false → chỉ test shops được sync |
| `sync_feed_consumer.test_shops_ids` | Whitelist shop IDs | Shops này được sync khi global flag disabled |
| `sync_feed_multiple_country_apr_2022` | Feature switch | Nếu enabled → route sang flow cũ |
| `amazon_s3_feeds.storage_class` | S3 storage class | STANDARD  |

### C. S3 Bucket Info

| Bucket | Prefix | Content Type | Access |
|----|----|----|----|
| `sbase-feeds` | `feeds/{shop_id}/` | CSV, JSON, TXT | Public Read |

### D. Code References

| File | Mô tả |
|----|----|
| `sbase/product/services/product_feeds.py` | Python scheduler |
| `go/app/product/consumer/sync_feed_consumer/sync_feed_consumer.go` | Go consumer handler |
| `go/app/product/consumer/sync_feed_consumer/internal/services/product_feed_services/product_feed_processor.go` | Feed processor |
| `go/app/product/consumer/sync_feed_consumer/internal/services/product_feed_services/csv_uploader.go` | CSV uploader |
| `go/app/product/consumer/sync_feed_consumer/internal/services/product_feed_services/json_uploader.go` | JSON uploader |
| `go/pkg/models/sb_product_feeds.gen.go` | Feed DB model |