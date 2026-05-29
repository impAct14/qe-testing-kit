# Upsell - Bundles

As a merchant, I want to customize the display of Bundle offers on my store, so that it fits best with the visual of my store and effectively offer attractive combos to buyers, thus increase AOV & AOI.

## Resources

* Update Apr 2024: [Trello](https://trello.com/c/Q5DQqtoE)
  * [Wireframe](https://www.figma.com/file/HcVc1H489L995ZV3VkZiXO/ShopBase-Dashboard-Wireframe?type=design&node-id=24053%3A23552&mode=design&t=tX4GarzRFbKBeLzw-1)
  * Design
  * [Feature review docs](https://docs.google.com/document/d/1FToMp-yJZO8MQRB38qEePwjvkaWfcEwoW4dVjNu9KM8/edit#heading=h.sjlduxryqq0p)
* Relate spec: [Web builder - Block - Bundles](https://kb.ocg.to/doc/web-builder-block-bundles-GD5Iy53ahS)

## Acceptance Criteria

### 1. General

* ==Mỗi bundle có số sản phẩm min = 2==
* Discount is optional và được áp dụng khi toàn bộ product trong bundle đc add to cart
* User có thể set up 3 loại bundles
  * Specific product: chọn sản phẩm cụ thể tạo thành bundle
  * Each collection as a bundle: Với mỗi sản phẩm trong collection A, match với x sản phẩm khác cùng collection A
  * Products with the same product tags: Với mỗi sản phẩm có gắn tag A, match với x sản phẩm khác cùng tag A
* Tại màn list các offer, hiển thị 1 offer mặc định <Bundle optimizer> (previously Smart recommendation) lên đầu
  * User có thể active/ inactive nhưng ko thể xóa/ duplicate offer này
  * User có thể vào edit offer
* Một product có nhiều bundle thì ưu tiên offer có giá trị discount lớn hơn

### 2. Bundle optimizer (default)

* Mặc định của offer này sẽ clone từ store template
* User có thể vào detail của offer
  * Offer's message
  * Status
  * Chọn và sắp xếp thứ tự ưu tiên 
  * Discount: % OFF, Amount OFF

### 3. Specific product

* User có thể search và select từ 2 sản phẩm trở lên để add vào bundle
* Mặc định Bundle sẽ được hiển thị cho mọi sản phẩm đc add vào bundle đó
  * User có thể chọn không show bundle cho 1 số product nhất định
* Một sản phẩm có thể có nhiều bundle

### 4. Each collection as a bundle

* Với mỗi sản phẩm trong collection A, match với x sản phẩm khác cùng collection A
* User có thể lựa chọn sẽ áp dụng cho những collection nào
* User có thể lựa chọn bundle sẽ có bao nhiêu sản phẩm, bao gồm cả sản phẩm đang view
  * Số sản phẩm trong bundle >1
  * Nếu số sản phẩm trong collection < `số user setting max product` thì hiển thị toàn bộ sp trong collection
* Trường hợp cả collection có duy nhất 1 sản phẩm thì ko có bundle nào được hiển thị
* User có thể chọn cách match sản phẩm
  * Best sellers in the same collection: match sp đang view với X-1 sản phẩm khác đang bán chạy nhất trong cùng collection (rule xác định sp best seller giữ nguyên)
  * Highest price in the same collection: match sp đang view với X-1 variant của sản phẩm khác có giá cao nhất
  * Lowest price in the same collection: match sp đang view với X-1 sản phẩm khác có giá thấp nhất
  * Title similarity with the same collection: match sp đang view với X-1 sản phẩm khác có tên tương đồng

### 5. Product with the same product tags

* Với mỗi sản phẩm có gắn tag A, match với x sản phẩm khác cùng tag A
* User có thể lựa chọn sẽ áp dụng cho những product tags nào nào
* User có thể lựa chọn bundle sẽ có bao nhiêu sản phẩm, bao gồm cả sản phẩm đang view
  * Số sản phẩm trong bundle **>1**
  * Nếu số sản phẩm trong tag < `số user setting max product` thì hiển thị toàn bộ sp trong tag
* Trường hợp cả tag có duy nhất 1 sản phẩm thì ko có bundle nào được hiển thị
* User có thể chọn cách match sản phẩm
  * Best sellers with the same tag: match sp đang view với X-1 sản phẩm khác đang bán chạy nhất trong cùng tag (rule xác định sp best seller giữ nguyên)
  * Highest price with the same tag: match sp đang view với X-1 sản phẩm khác có giá cao nhất
  * Lowest price with the same tag: match sp đang view với X-1 sản phẩm khác có giá thấp nhất
  * Title similarity with the same tag: match sp đang view với X-1 sản phẩm khác có tên tương đồng

### 6. Type of discount

* % OFF
* Amount OFF
* Fixed price

## Note (optional)

!!Quality Checklist!!

* !!Viết thêm note để làm rõ thêm về user story.!!
* !!Cho biết những việc cần làm, những mục nào thuộc phạm vi user story và những mục nào không.!!
* !!Đưa thêm các resource link hoặc file liên quan (Plact, ERD, Mindmap)!!

## Risks

!!Quality Checklist!!

* !!Liệt kê các risk, highlight các risk khả năng xảy ra cao để Dev & QE team nắm được và liên kế hoạch tương ứng!!

## Ideas for next updates

!!Quality Checklist!!

!!Bổ sung thêm các ideas chưa triển khai được ngay tại thời điểm hiện tại để team có thể nhìn thấy hướng phát triển tiếp theo và có cách cấu trúc phù hợp.!!

* !!List thêm các ý tưởng và hướng phát triển tiếp theo của feature!!
  * !!Nên list các phần idea đã clear (chỉ chưa triển khai đc vì constraints về thời gian, nguồn lực, dependencies...), không nên list quá nhiều dễ gây nhiễu loạn thông tin!!
* !!Link đến wireframe hoặc demo để dễ tưởng tượng hơn (nếu có)!!

## Technical Note

!!Quality Checklist!!

* !!Viết dạng free form hoặc link tới các doc chưa technical design, note.!!
* !!Dev team cần chủ động plan và update phần này để các member khác maintain feature có thể dễ hiểu hơn về user story.!!