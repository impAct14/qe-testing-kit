# Website builder - Block - Product gallery

As a ShopBase merchant, I want to customize product gallery on my product page, so that they look good and help increase add to cart rate

## Resources

* [Wireframes](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?node-id=17430%3A266243&t=6e8Fl25K2bpZyq9D-1)
* [Design](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/%5B-WB-%5D-Blocks?type=design&node-id=64358-141096&mode=design&t=2oYuM3KaprbDn2CO-11)

## Context (optional)

* Viết các ngữ cảnh liên quan tới user story.
* Ví dụ: Purchaser thêm sản phẩm vào cart, sau đó qua trang checkout.

## Flows, Scenarios (optional)

### Main Flows

### Other Flows, Cases

## Acceptance Criteria

* Merchant có thể insert được gallery block từ insert panel.
* Merchant cần phải bind content của block này với product media trong entity product theo như [case 2 phần concept về biến](https://docs.ocg.to/books/shopbase-specs/page/website-builder---data-source-variables/13335#bkmrk-trong-entity-pages)
* Merchant có thể chỉnh sửa layout trên desktop và mobile (chi tiết xem tại [design](https://www.figma.com/file/iWtDIFZS6GIi3OS95CIZxV/Shopbase-Creator-Dashboard?node-id=22102%3A438177&t=aLvTZMs42ulm4gkc-1))
  * Carousel: 
    * merchant có thể setting UI cho navigation type
    * ==merchant có thể chỉnh sửa kích cỡ navigation (S, M, L) ở navigation bar (==[==design==](https://www.figma.com/file/SJBTMB16eJEG6R1lI2xyKu/Update-mockup-navigation-in-Product-Gallery?type=design&node-id=76767-12392&mode=design&t=QO5ctOQCp8ZH39v6-4)==)==
  * Mix: merchant có thể setting khoảng cách giữa các image
  * Grid: merchant có thể lựa chọn 1 hoặc 2 ảnh trên 1 dòng và khoảng cách giữa các ảnh.
* Merchant có thể chỉnh sửa radius của 1 media ở trong block
* Ngoài ra merchant có thể chính sửa những style common của 1 block bao gồm: width, height,...
  * Resize responsively đến min width, height. Nếu quá min width, height thì crop content. Xem chi tiết về behavior trên design.
* Merchant có thể lựa chọn ratio cho media, xem [design](https://www.figma.com/file/iWtDIFZS6GIi3OS95CIZxV/Shopbase-Creator-Dashboard?node-id=22233%3A388256&t=aLvTZMs42ulm4gkc-1)
* Merchant bắt buộc phải connect media của product gallery với phần với media của một sản phẩm
  * Nếu section/container chứa gallery nằm ở trang product và bật page's data hoặc section/container connect với 1 product thì block sẽ render medias của product đó ở webfront preview trong vòng 1s.
    * Merchant có thể xem block gallery đang được connect với sản phẩm nào.
  * Ở trường hợp còn lại thì không thì hiển thị alert message: "Section containing this block must be connected to product data. Please connect" (nằm trong container thì thay section = container)
    * Merchant connect section/container tới page's data (nếu ở trang product page) hoặc data source là 1 product. Xem chi tiết [case 2 ở specs sau](https://docs.ocg.to/books/shopbase-specs/page/website-builder---data-source-variables/13335#bkmrk-trong-entity-pages).
* ==Trên desktop, user có thể tuỳ chỉnh cách mà buyer hover vào previewing product trong product gallery theo các cách sau:==
  * ==Hover vào thì zoom khu vực hiển thị đó lên x lần (design tính)==
  * ==Hover vào thì hiện icon phóng to, click vào thì hiện ra popup tập trung vào việc chỉ hiển thị product image gallery==
  * ==Hover vào thì hiện popup nhỏ show phần chi tiết được zoom lên==
* ==Trên mobile, user có cách để xem detail ảnh product bằng cách click vào ảnh thì hiện ra popup tập trung vào việc chỉ hiển thị product image gallery==
* Behavior của block trên webfront
  * User chọn variant nào thì ảnh của variant đó sẽ xuất hiện ở các vị trí đầu tiên:
    * Với layout carousel, khi user chọn ảnh ở variant picker thì ảnh của variant đó sẽ nhảy lên vị trí thumbnail (vị trí ảnh đầu tiên và lớn nhất). Trong trường hợp variant có nhiều ảnh thì ảnh đầu tiên của variant sẽ hiện ở thumbnail.
    * Với layout mix và grid, khi user chọn variant A ở variant picker thì ảnh A được đẩy lên các vị trí đầu tiên.
      * Khi user chọn variant khác B khác A thì ảnh của A sẽ được chuyển sang bên phải, ảnh của B hiển thị ở các vị trí đầu tiên.
    * Nếu merchant bật "Auto select first variant" ở trong [product setting](https://docs.ocg.to/books/shopbase-specs/page/website-builder---data-source-variables/13335#bkmrk-trong-entity-pages) thì sẽ hiển thị ảnh của variant đầu tiên.
    * Đối với live preview của campaign, ở setting Personalize
      * Nếu user chọn option có Instant live preview, sau khi nhập các custom option thì sẽ slide ảnh, nhảy lên vị trí đầu tùy theo layout type như logic ở trên
      * Nếu user chọn option có preview button thì action Preview sẽ hiển thị ở [block variant picker](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block---variant-picker/13497)
    * Buyer có thể click vào để xem ảnh full. Khi xem ảnh full buy có thể chọn ảnh để xem ở slider phía dưới.
    * Buyer có thể swipe ở mobile để chuyển giữa các media; không swipe được từ media cuối sang media đầu
    * Với video buyer có thể click vào để mở video ở modal và play video ngay lập tức.
* Default các thuộc tính khi merchant thêm mới block product gallery thì xem trong design.

## Note (optional)

## Ideas for next updates

* Block này chỉ có thể được insert ở trang product page

## Technical Note

* Test design: <https://docs.ocg.to/books/qe---test-design/page/website-builder---block---gallery/13714>
* Test case: <https://test-hub.ocg.to/admin/th/case/?tags__pk__exact=70>