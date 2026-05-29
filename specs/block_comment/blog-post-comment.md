# Blog Post Comment

As a merchant, I want to customize comment block so that I can design my website more simply and professionally

## Resources

* [Wireframes](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?node-id=19429%3A293116&t=hq5BxoHbhTclJX5i-1)
* [Design](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/%5B-WB-%5D-Blocks?type=design&node-id=64365-249683&mode=design&t=2oYuM3KaprbDn2CO-11)
* [Design phần datasource](https://www.figma.com/file/iWtDIFZS6GIi3OS95CIZxV/Shopbase-Creator-Dashboard?node-id=18445%3A337984&t=rOjrlIfUGdvPulGo-1)
* [Spec Website builder - Editor view for blog, blog posts](https://docs.ocg.to/books/shopbase-specs/page/website-builder---editor-view-for-blog-blog-posts/13554)
* [Spec Website Builder - Block Setting](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting/12571)
* [Spec variables, datasource](https://docs.ocg.to/books/shopbase-specs/page/website-builder---data-source-variables/13335)

## Context

* Comment là 1 block có thể kéo từ insert panel vào, drag & drop trong web builder

## Acceptance Criteria

* Đây là 1 block force bind biến, variable type là Comment. Logic insert, drag, drop block này follow [Spec variables, datasource](https://docs.ocg.to/books/shopbase-specs/page/website-builder---data-source-variables/13335) ([design).](https://www.figma.com/file/iWtDIFZS6GIi3OS95CIZxV/Dashboard-Shopbase-Creator?node-id=30779%3A465951&t=QyQ8fhQgAaJQLxTn-4)
* Merchant có thể chỉnh sửa được Setting của block.
  * **Content source:** Gán variable cho block
  * **Comment loading:** Pagination/Load more
    * Chọn Pagination > hiện setting Comments per page. Phần block hiển thị pagination
    * Chọn Load more > hiện setting Comments per load. Phần block hiển thị See more button, button này sẽ ẩn đi trên storefront khi đã hiện hết post
* Trong Block style: bao gồm các setting chung của 1 block, trừ height. Height của block luôn auto hug content.
* Merchant có thể resize width của block
  * Block sẽ có 1 min width ở trên desktop và mobile, user không để kéo width nhỏ hơn min width.
* Quickbar của block gồm các setting: Up & Down, Delete, Duplicate, Save to library, Visible, Setting (spec [Quickbar setting](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting/12571))
  * Nhấn vào setting > mở ra block setting ở sidebar
* Trên store front, web visitor có thể view các publish comment, insert và reply các comment, flow như cũ
* Trong dashboard, admin có thể setting how comment is handled và manage các comment, flow vẫn như cũ nhưng bỏ option Comments are disable (chi tiết [spec)](https://docs.ocg.to/Comments%20are%20disable)