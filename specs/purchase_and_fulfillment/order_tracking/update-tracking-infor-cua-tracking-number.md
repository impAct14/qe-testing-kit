# Update tracking infor của tracking number

## Context

Logic lấy shipment status và tracking info hiện tại: [https://docs.ocg.to/books/shopbase-project-info/page/crawl-shipment-tracking-info---technical-docs/859](https://docs.ocg.to/books/shopbase-project-info/page/crawl-shipment-tracking-info---technical-docs/859)

YunAPI doc: [云途物流API接口开发规范OMS-202106.pdf](https://docs.ocg.to/attachments/4)

1: mới tạo đơn, hàng vẫn chưa tớ bên vận chuyển  
2: intransit  
3: khách đã nhận hàng  
4: hàng đang ở kho hải ngoại  
5: đơn hàng đã bị hủy (thường hàng vẫn ở nội địa)  
6: giao hàng không thành công  
7: hàng phát không thành công, trả về kho hải ngoại

## Acceptance criteria

- Update thông tin lưu shipment status: 
    - `shipment_status`: là shipment status lấy được từ tracking number. Lưu ý sau khi last\_mile tracking number được tạo, tiếp tục crawl thông tin thông tin shipment status theo tracking number.
    - `lastmile_shipment_status`: là shipment status lấy được từ last mile tracking number. Cần bổ sung thêm trường thông tin để lưu lại thời gian last mile tracking number được tạo. Việc crawl shipment status sử dụng last mile tracking number được thực hiện sau khi last mile TN được tạo, tần suất 1 ngày 1 lần.
- Logic việc crawl `shipment_status`: 
    - Nếu thông tin trả về `not_found`, hiện để status là `delayed` và tiếp tục crawl ở lần tiếp theo.
    - shipment status được xem là `not_found` khi API của Yun trả về PackageState = 0 hoặc không trả về thông tin.
    - Sau 5 ngày liên tục status trả về là `not_found`, chuyển shipment status thành `not_found` và dừng crawl shipment status cho TN đó.
- Update logic các value trong trường `shipment_status` của CrossPanda. Các value của shipment\_status được lấy dựa trên PackageState mà API của Yun trả về như sau:

<table border="1" id="bkmrk-packagestate-shipmen" style="border-collapse: collapse; width: 100%; height: 261px;"><tbody><tr style="height: 29px;"><td style="width: 50%; height: 29px;">**PackageState**</td><td style="width: 50%; height: 29px;">**Shipment\_status**</td></tr><tr style="height: 29px;"><td style="width: 50%; height: 29px;">0: Không có thông tin</td><td style="width: 50%; height: 29px;">not\_found</td></tr><tr style="height: 29px;"><td style="width: 50%; height: 29px;">1: mới tạo đơn, hàng vẫn chưa tớ bên vận chuyển</td><td style="width: 50%; height: 29px;">tracking\_created</td></tr><tr style="height: 29px;"><td style="width: 50%; height: 29px;">2: in transit</td><td style="width: 50%; height: 29px;">in\_transit</td></tr><tr style="height: 29px;"><td style="width: 50%; height: 29px;">3: buyer đã nhận hàng</td><td style="width: 50%; height: 29px;">delivered</td></tr><tr style="height: 29px;"><td style="width: 50%; height: 29px;">4: hàng đang ở kho hải ngoại</td><td style="width: 50%; height: 29px;">arrived\_border</td></tr><tr style="height: 29px;"><td style="width: 50%; height: 29px;">5: đơn hàng đã bị hủy (thường hàng vẫn ở nội địa)</td><td style="width: 50%; height: 29px;">order\_canceled</td></tr><tr style="height: 29px;"><td style="width: 50%; height: 29px;">6: giao hàng không thành công</td><td style="width: 50%; height: 29px;">failed</td></tr><tr style="height: 29px;"><td style="width: 50%; height: 29px;">7: hàng phát không thành công, trả về kho hải ngoại</td><td style="width: 50%; height: 29px;">attempted\_delivery</td></tr></tbody></table>

- Sử dụng YunExpressAPI để get last mile tracking number của tất cả các shipment có carrier là YunExpress, không chỉ giới hạn fulfillment service là CrossPanda.
- Bổ sung thêm alert cho những tracking number mà shipment status đang trả về là not\_found, bắn lên room \_\_\_\_ trên Slack. Alert cần có đầy đủ các thông tin sau: tracking number, last-mile tracking number, shipment status hiện tại, carrier.

### Update 

- Khi order có last mile (do ops import hoặc do Yun trả về qua API), trên order confirmation 
    - Crawl shipment status của cả 2 track
    - Logic hiển thị tracking number và shipment status cho buyer 
        - Ưu tiên hiển thị tracking+ shipment status của track có status cao hơn tracking\_created &lt;arrived\_border&lt; in\_transit&lt; ready\_for\_pickup&lt; attempted\_delivery&lt; delivered
        - Trường hợp track 1 hoặc track 2 `failure, not_found, carrier_not_found, invalid, error` -&gt; show shipment status của track còn lại
        - Trường hợp cả 2 track đều ``failure, not_found, carrier_not_found, invalid, error`` -&gt; show shipment status ``synchronizing``
        - Notify trên slack với shipment status là `undelivered, delayed, failure, not_found, carrier_not_found, invalid, error`
            - format noti Order id + tracking number+ shipment status
            - tag sếp Ánh+ PM + group SBFF fulfillment
- Logic hiển thị tracking step 
    - Show tracking step của cả 2 track
- [Test case](https://test-hub.ocg.to/admin/th/case/?module__pk__exact=1130&include_submodules=1)