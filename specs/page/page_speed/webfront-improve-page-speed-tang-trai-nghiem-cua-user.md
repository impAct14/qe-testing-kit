# Webfront - Improve Page speed tăng trải nghiệm của user

As a merchant, I would like to have my page loads fast while complying with web standard so that my customer can get better shopping experience

## Resources

* No comment

## Context

## Flows, Scenarios

## Acceptance Criteria

* Điểm Mobile & Desktop trên Google Page Speed Insights phải đạt xanh cho tất cả các templates/pages được sử dụng với built-in blocks & sections
* Buyer có được trải nghiệm content của page được load mà không gặp bất kỳ trở ngại nào
  * Buyer nhìn được loading của page khi chưa có các content của page chưa được tải xong.
  * Toàn bộ các section/block trong sales page được xử lý SSR, ngoại trừ Checkout form sẽ được hydrate sau
    * Checkout form chỉ được hydrate khi buyer bắt đầu thực hiện action tương tác đầu tiên như click, scroll
  * Các ảnh trong 4 section đầu tiên cần được load đầu tiên, các ảnh còn lại được lazy load dần theo scroll của buyer (?)
  * Ảnh hoặc Video khi chưa được load về cần hiển thị loading spinner hoặc skeleton shimmer effect theo đúng design
  * Các ảnh được get theo đúng size box được hiển thị trên storefront
  * Các ảnh cần được serve theo format mới, tối ưu hơn trên web là webp
* Các ảnh trên webfront được cache để đảm bảo các lần refresh hoặc truy cập sau đều không gặp ảnh hưởng gì
* Các CSS/JS/Blocks/Section không sử dụng trên sales page cần đảm bảo không được load cùng page
* Các content tĩnh khác như text block của các section khác, landing page khác cần được tách ra & không load cùng
* Merchant có thể preview content ngay sau khi save content mới trên web builder mà không gặp phải trở ngại như content bị cache, phải refresh nhiều lần
  * Sau khi nhấn save, đảm bảo toàn bộ các cache content cũ phải được flush hoặc khi request page mới từ web builder hoặc storefront sẽ đều request content mới

## Note (optional)

* 17/5: Pagespeed mới làm preload với một số blocks
  * Feature collection
  * Product list
  * Product gallery
  * Collection list
  * Xử lý mấy phần font, boostrap api bị chậm, css 3rd party, SSR bị chậm.

## Ideas for next updates

Bổ sung thêm các ideas chưa triển khai được ngay tại thời điểm hiện tại để team có thể nhìn thấy hướng phát triển tiếp theo và có cách cấu trúc phù hợp.

* List thêm các ý tưởng và hướng phát triển tiếp theo của feature
  * Nên list các phần idea đã clear (chỉ chưa triển khai đc vì constraints về thời gian, nguồn lực, dependencies...), không nên list quá nhiều dễ gây nhiễu loạn thông tin
* Link đến wireframe hoặc demo để dễ tưởng tượng hơn (nếu có)

## Technical Note

* Viết dạng free form hoặc link tới các doc chưa technical design, note.
* Dev team cần chủ động plan và update phần này để các member khác maintain feature có thể dễ hiểu hơn về user story.