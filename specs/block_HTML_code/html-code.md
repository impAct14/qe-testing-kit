# HTML code

As a merchant, I want to to be able to add custom codes to pages on my store, in case some actions are not supported by web builder

## Resources

* [Wireframes](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?node-id=19300%3A313681&t=RTjBoEVDX5I5V68G-1)
* [Design](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/%5B-WB-%5D-Blocks?type=design&node-id=64365-209745&mode=design&t=2oYuM3KaprbDn2CO-11)
* [Spec mô tả Heading & Paragraph](https://www.figma.com/file/R1BQoafo2EJJq5koITiKzk/Webfront-kit?type=design&node-id=11059%3A1423&mode=design&t=6y1T30WE4EDnIMNY-1)
* [Spec Website builder - Editor view for blog, blog posts](https://docs.ocg.to/books/shopbase-specs/page/website-builder---editor-view-for-blog-blog-posts/13554)
* [Spec Website Builder - Block Setting](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting/12571)
* [Spec HTML section của theme editor v2](https://docs.ocg.to/books/beespecs-archive/page/apps%3Ashopbase_backend%3Aonline_store%3Athemes%3Atheme_editor_-_roller_theme%3Acustom_html/3069)
* [Spec variables, datasource](https://docs.ocg.to/books/shopbase-specs/page/website-builder---data-source-variables/13335)

## Context

* HTML code là 1 block có thể kéo từ insert panel vào, drag & drop trong web builder

## Terms

* WYSIWYG Editor dùng để chỉ editor trong admin dùng để dựng description của sản phẩm, blog post...

## Acceptance Criteria

* Đây là 1 block bình thường, không bắt buộc phải connect block với variable, variable type có thể connect là HTML gồm blog content, product description, policy page content. Các nội dung này bằng WYSIWYG Editor trong admin dashboard.
  * Polict page được set-up trong admin dashboard mục Page (spec [\[PLB,PB,SB\] Update page management: Cho phép seller customize các policy pages](https://docs.ocg.to/books/shopbase-specs/page/plbpbsb-update-page-management%3A-cho-phep-seller-customize-cac-policy-pages/14736))
* Logic insert, drag, drop block này follow [Spec variables, datasource](https://docs.ocg.to/books/shopbase-specs/page/website-builder---data-source-variables/13335) ([design).](https://www.figma.com/file/iWtDIFZS6GIi3OS95CIZxV/Dashboard-Shopbase-Creator?node-id=30779%3A465951&t=QyQ8fhQgAaJQLxTn-4)
* Nếu không connect block với variable, merchant có thể input code manually
  * Merchant nhập custom HTML code cho block
  * Merchant có thể expand field nhập HTML code, nhập trong pop-up
    * Nhấn Save để update code, đóng pop-up
    * Nhấn Cancel hoặc (x) để hủy những thay đổi trong pop-up
  * Render đoạn code merchant nhập để block hiển thị giá trị tương ứng
* Sau khi connect HTML block với variable tương ứng thì map style của các thẻ trong WYSIWYG Editor với website style trong WB và Webfront như sau:
  * H1 --> H4: tương đương H1 --> H4 trong web style.
  * H5, H6 --> H5, H6. Xem chi tiết styling của [H5, H6 ở đây](https://www.figma.com/file/R1BQoafo2EJJq5koITiKzk/Webfront-kit?type=design&node-id=11059-1423&mode=design&t=6y1T30WE4EDnIMNY-0).
  * Paragraph --> map với P2.
  * Preformatted thì vẫn giữ nguyên style
  * Nếu merchant override các thẻ với font family và font size riêng ở WYSIWYG editor thì text trong WB sẽ ăn theo style override.
  * Ở những setting khác trong WYSIWYG Editor như thế nào thì khi render ở WF và WB sẽ hiển thị y như vậy.
* Trong Block Design: Bao gồm các setting chung của 1 block.
* Merchant có thể resize width, height của block
  * Block sẽ có 1 min width ở trên desktop và mobile, user không để kéo width nhỏ hơn min width.
* Quickbar của block gồm các setting: Up & Down, Delete, Duplicate, Save to library, Visible, Setting (spec [Quickbar setting](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting/12571))
  * Nhấn vào setting > mở ra block setting ở sidebar

## Note

* Dev suggest số ký tự giới hạn user nhập vào field Custom HTML code, một số bên như webflow không giới hạn số ký tự user nhập. <https://university.webflow.com/lesson/custom-code-embed>
* Bỏ một số logic
  * Khi đã connect đến 1 policy page, nếu là store plusbase/printbase, user ko thể xóa/ẩn block html và không thể đổi connect sang policy page khác; các component (section, tab, accordion,...) chứa block html lúc này cũng ko thể xóa/ẩn/đổi datasource dc \~> Do đã có block policy xử lý vấn đề này rồi.
  * Nếu merchant soạn nội dung sử dụng table, khi render ở WB và WF trên mobile thì các cell sẽ full width 1 dòng.
  * Khi connect đến policy page, nếu là store shopbase, user có thể đổi connect qua lại các policy page khác. Trong store plusbase/printbase, nếu block html dc kéo từ insert panel vào: ko thể connect block đến 1 policy page bất kỳ