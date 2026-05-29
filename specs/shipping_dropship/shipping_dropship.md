# Odoo - Update logic shipping method for product

As a Operation staff, I want to select the right shipping method for each product so that when orders being fulfilled, it will be assigned to the right shipping line.

### Resources

- [Wireframe](https://whimsical.com/odoo-product-5Hthv31Ari5vKgGSmRi3Eu)

### Context 

- Có nhiều sản phẩm chỉ ship được 1 lineship đặc biệt (line chất lỏng, sản phẩm quá khổ,...) nhưng hiện tại hệ thống sẽ hiển thị cho merchant chọn tất cả các lineship miễn là thỏa mãn cân nặng được config trong[ shipping method trên Odoo](https://erp-fulfillment.shopbase.com/web#action=427&model=delivery.carrier&view_type=list&cids=1&menu_id=245)
- Chỉ có sản phẩm điện tử (Electronic products) mới có line riêng, được hiển thị dưới dạng checkbox trong product để nhận dạng. Còn các sản phẩm khác thì không có dẫn đến trường hợp khách hàng/CS/Ops phải mất thời gian chuyển đổi lineship trước khi fulfill orders.
- Trong trường hợp khách hàng đặt nhầm lineship thì đơn hàng đó đến đơn vị vận chuyển sẽ không ship đi được và bị trả lại

## Acceptance Criteria


##### Tạo 1 bảng chứa cấu hình các shipping type (x.delivery.type)

(đặt tên model và field thêm x\_ để phân biệt các field/table default của Odoo)

- Shipping type sẽ bao gồm 2 thông tin: 
    - Name (required)
    - Status: Enable/Disable (enable by default)
- User có thể create/edit/delete các record shipping type 
    - Khi shipping type được edit name, update các thay đổi vào product và shipping method mà type này được gán
    - Khi shipping type được disable/delete, nếu record này đã được gán vào shipping method và product, báo lỗi yêu cầu user update lại thông tin trước khi disable/delete `This shipping type has been set for {{Shipping method name (id)}} and {{product name}}. Please check again.`

##### Update trang shipping method (delivery.carrier) để có thể chọn được shipping type 

- Liên kết bảng shipping type (x.delivery.type) và bảng config shipping method (delivery.carrier) 
    - Tạo 1 field `Shipping type` (x\_shipping\_type trong delivery.method, many2one đến x.delivery.type) (không require)
    - Chỉ hiển thị các shipping type có status = enable
    - User chỉ có thể select 1 shipping type cho 1 shipping method

##### Update trang product để có thể chọn shipping type

- Liên kết bảng shipping type và product (product.template) 
    - Tạo 1 field `Shipping method` (many2many đến x.delivery.type)
    - Chỉ hiển thị các shipping type có status = enable
    - Cho phép user chọn 1 hoặc nhiều shipping type
    - <span style="text-decoration: line-through;">Cho phép user để trống `shipping type` (x\_shipping\_method = null) </span>
    - <span style="background-color: #fbeeb8;">User required điền shipping method khi edit product, user cần chọn ít nhất 1 giá trị shipping method để save được product</span>

##### Logic áp dụng shipping method 

- Khi product được lựa chọn các `shipping type` tương ứng, chỉ hiển thị các shipping method được gán các type đã được lựa chọn trong quotation (VD: user lựa chọn shipping method = liquid =&gt; product sẽ lấy tất cả các shipping method được gán shipping type = liquid)
- Trong trường hợp product đã được lựa chọn shipping type tương ứng, tuy nhiên shipping method có type này lại không đáp ứng được (VD: product weight = 0.5 được gán type = liquid nhưng các shipping method có type = liquid lại đang setting weight = 0.8 trở lên) =&gt; báo lỗi hệ thống cần set up lại weight và shipping method `Product weight {{product variant name (id)}} invalid. Please check again`
- Luôn đảm bảo rằng product sẽ luôn luôn có ít nhất 1 shipping method. Nếu product không được set shipping type, sẽ auto đi theo logic lựa chọn lineship đã có. (áp dụng tính toán và hiển thị tất cả shipping method thỏa mãn theo product weight)
- Logic hiển thị shipping method theo type trên quotation: 
    - Chỉ hiển thị các shipping method có type được lựa chọn để gán cho product (VD: product A được gán shipping type = liquid &gt; quotation chỉ hiển thị Shipping method = liquid đi tất cả các destination available)
    - Default hiển thị shipping method có destination = US có shipping cost thấp nhất trong màn hình quotation detail

##### Logic áp dụng shipping method khi fulfill order 

- Update fulfill order page để có thể hiển thị shipping cost theo shipping type của product
- Update UI để hiển thị lỗi khi order không thể ship do location không được set up trong shipping type của product đó
- Update logic tách package khi fulfill với trường hợp order có line ship đặc biệt
- Đảm bảo phần replace/change mapping ở màn fulfill thì shipping method sẽ được cập nhật
- Tính case 1 order có nhiều lineship trong đó có lineship đặc biệt

#### <span style="background-color: #ffff00;">Áp dụng logic set up shipping type cho SBFF và PlusBase </span>

<span style="background-color: #ffff00;">Update logic set shipping type cho PlusBase </span>

- <span style="background-color: #ffff00;">Shipping type được team Ops set trong product Odoo cần được hiển thị trong PlusBase catalog/private request </span>
- <span style="background-color: #ffff00;">[Logic tính shipping của PlusBase](https://docs.ocg.to/books/shopbase-specs/page/plb-request-aliexpress-products/10778#:~:text=Khi%20%C4%91%C3%A3%20c%C3%B3,s%E1%BA%BD%20l%C3%A0%20%242.0) theo công thức First item và Additional item </span>

## Technical Note

- Viết dạng free form hoặc link tới các doc chưa technical design, note.
- Dev team cần chủ động plan và update phần này để các member khác maintain feature có thể dễ hiểu hơn về user story.

## Test Cases

- Liệt kê danh sách và link tới các test cases, test modules liên quan mà Dev, QA cần test khi có thay đổi tới feature.