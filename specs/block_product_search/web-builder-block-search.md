# Web Builder - Block - Search

As a merchant, I would like to have search function on my store so that my customers can search for products they want

## Resources

* [Wireframe](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?node-id=31584%3A333678&t=kCW5tfPF9zivv9Yb-1)
* [Design](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/%5B-WB-%5D-Blocks?type=design&node-id=64354-239772&mode=design&t=2oYuM3KaprbDn2CO-11)

## Context

## Flows, Scenarios

## Acceptance Criteria

* Merchant có thể add thêm block search từ Insert Panel vào trong page bất kỳ trong web builder
* Merchant có thể điều chỉnh kích thước của Search block tùy ý, kích thước tối đa phụ thuộc container/column/row đang chứa search block
* Merchant có thể điều chỉnh được các settings & style cho search block gồm
  * Design
    * Toàn bộ các style common của Web Builder
  * Content
    * Merchant có thể chuyển đổi giữa hai type cho Search block: Icon Only hoặc Search Bar
      * Default type là Search Bar
      * Khi chuyển sang type Icon Only, Search bar chỉ hiển thị khi buyer click vào icon trên Storefront
        * Search bar được stick on top của viewport & hiển thị với effect slide in (hiển thị) & slide out (dismiss khi buyer click ra ngoài area của search bar)
        * Các element của Search Bar (Icon, Input Field, CTA Button) sử dụng chung setting đã cài đặt của Search Block
    * Place Holder Text
    * Icon:
      * Có thể lựa chọn ẩn hoặc hiện icon
      * Có thể lựa chọn icon từ trong list
    * Merchant có thể lựa chọn show button search & customize được label của button. Mặc định không show button
    * Merchant có thể tắt bật setting show search suggestion, mặc định sẽ tắt. Khi buyer search thông tin này trên storefront thì hiện sản phẩm có title thỏa mãn rule sau:
      * Chứa một xong các từ được điền ở thanh search.
      * Không phân biệt uppercase, lower case.
      * Strip các dấu cách ở đầu, cuối câu của input.
      * Chấp nhận điền các ký tự đặc biệt, emoji.
      * Kết quả suggestion cần hiển thị tối thiểu 0.3 kể thì khi buyer dừng nhập.
      * Search suggestion hiển thị tối đa 5 sản phẩm.
      * Thứ tự sắp xếp sản phẩm:
        * Các sản phẩm có title chứa càng nhiều từ trong search input sẽ ưu tiên hiển thị lên trước. VD search input có 3 từ là "Summer blue shoes" thì sẽ ưu tiên các sản phẩm có chứa cả 3 từ kia trước, sau đó đến 2 từ rồi cuối cùng là 1 từ.
        * Nếu 2 sản phẩm chứa cùng số từ nhưng thứ tự khác nhau thì sẽ ưu tiên các sản phẩm có title match với search input hơn. Cũng với VD trên thì ưu tiên sản phẩm có title là chứa "summer blue" trước "blue shoes"
* Khi buyer thực hiện action search (nhấn enter hoặc click vào CTA Button), buyer sẽ được redirect đến trang Search Result tại URL = {primary_domain}/search?sort=created_at&q={search_keyword}

## Note (optional)

## Ideas for next updates

## Technical Note

## Test design/Testcase

<https://docs.ocg.to/books/qa---test-design/page/product-search/13547>