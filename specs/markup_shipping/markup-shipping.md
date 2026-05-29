# Markup Shipping

# Allow merchant to setup markup shipping

### Overview

Hiện tại shipping của shop PrintBase đang lấy theo của shop template nên khách ko thể tự setup đc.

### Flow Chart

### Common Issues

1. Ở hive cần tính refund ntn.

### Solution

1. Database 
    1. Thêm 1 table để lưu lại markup setting: 
        1. Repo: sbase-checkout-payment
        2. DMS: cmd/sbase/dms/shipping-zones-dms
        3. db: checkout
        4. [Table](https://dbdiagram.io/d/61cc2b933205b45b73d0a2b1)
2. Configure giá ở catalog 
    1. Call API để lấy ra các shipping rules của shop template. Hiện tại API `shipping_profiles` này đã check shop PBase thì sẽ lấy theo shop template rồi. 
        1. `cmd/sbase/api/shipping-zones-api/app/handlers/get_shipping_zones_by_shop_id_handler.go:88`
        2. Repo: `sbase-checkout-payment`
    2. Lấy base product để match với rule của shop template
    3. Search countries 
        1. Hiện tại base đã get list countries rồi, chỉ cần gọi ra và dùng, `state.base.countries`
        2. Dùng component `search-modal` ở shared để hiện phần search countries. `src/modules/setting/views/shipping/Form.vue:475`
    4. Phần tính estimated profit 
        1. Có func `handleProfit` ở trang pricing đã đang làm rồi, cần move đoạn tính này ra util để dùng chung cho trang pricing. `src/modules/print-base/views/pricing/Index.vue:1065` . Ở hàm này thì đang gọi API `list-pricing` để lấy thông tin của các loại fee
        2. Phần set +/- shipping thì sẽ xử lý UI hiện ra là đang chọn +/-. Xong sẽ convert về số để lưu lại trong db. Ví dụ: chọn - và số là 3 thì khi gọi API để lưu lại thì gửi lên sẽ là -3.
    5. API response: 
        1. ```
            {<br></br>"success":true,<br></br>"products":[...],<br></br>"process_percentage":4,<br></br>"payment_percentage":3<br></br>}
            ```
    6. Store vuex 
        1. Tạo thêm 1 module cho phần markup shipping: `src/modules/print-base/store/storeModules`
    7. Create API get markup shiping by shopId and save markup setting.
3. Activity log 
    1. [activity](https://docs.ocg.to/books/shopbase-sa/page/activities-log%28-audit-log-%29/7377)
4. Update campaign editor pricing tab 
    1. Ở phần 2.4 đã move cái profit ra util để dùng chung thì sẽ dùng lại để phần estimate profit sẽ giống nhau.
    2. Lấy markup setting từ API để override lại shipping hiện tại để giảm độ phức tạp cho API get shipping fee.
    3. Ref: 
        1. Repo: `sbase-dashboard`
        2. `src/modules/print-base/views/pricing/Index.vue:1065`
5. Update get shipping method when checkout 
    1. Sẽ thêm 1 phần check rule của shop PBase
    2. Ref: 
        1. Repo: `sbase-checkout-payment`
        2. `cmd/sbase/pkg/shipping_method/helpers/shipping_method.go:764`
    3. Giữ nguyên response `variantsNotShippable`, update lại `shippingMethodDtos` những method nào match với markup setting của shop thì sẽ override lại price, còn ko thì sẽ giữ nguyên.
6. Order  
    
    1. Show thông tin adjustment của markup shipping, cái này sẽ lưu thành 1 cột trong order, ngoài dashboard sẽ lấy ra để show.
    2. Số adjustment sẽ là tổng của các rule của tất cả lineItem trong order
    3. Ref: `src/modules/print-base/views/order/View.vue:849`
7. Update refund on hive-pbase 
    1. Update internal API để refund, cancel 
        1. Repo: Pbase
        2. Ref: `cmd/apps/pbase/api/internal-api/app/handlers/refund_seller_handler.go:75`
8. Update tính profit sau khi checkout 
    1. Thêm phần markup shipping khi tính profit, công thức cụ thể trong spec 
        1. Ref: 
            1. Repo: sbase-balance
            2. `cmd/sbase/pkg/pbase/order/order_generator.go:517cmd/sbase/consumers/balance-add-holding-amount-consumer/handlers/balance_add_holding_amount_handler.go:287`
    2. Thêm cột `markup_shipping_fee` và `merchant_refunded_markup_shipping` vào table `pbase_orders` để show ngoài dashboard và refund ở hive. Update cả proto.