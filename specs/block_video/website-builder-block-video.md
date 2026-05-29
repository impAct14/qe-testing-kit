# Website Builder - Block - Video

As a user (website editor/admin), I want to add video to my website so that I can give more information to my clients.

## Resources

* [Wireframes](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-Wireframe?node-id=11658%3A183787)
* [Design](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/%5B-WB-%5D-Blocks?type=design&node-id=64351-193288&mode=design&t=2oYuM3KaprbDn2CO-11)

 ![video.png](https://docs-files.bgroupltd.com/uploads/images/gallery/2022-09/scaled-1680-/5KpuKFPb5kXoQ7fh-video.png)

## Context

* Sau khi user insert block video, nếu user select block đó thì họ có thể chỉnh sửa block theo ý muốn của mình.
* Cần đọc specs [block setting](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting/12571) để hiểu structure chung của block và common setting (width, height, padding,...)

## Acceptance Criteria

* Khi user chọn block, show [quick bar và specific setting](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting/12571) ở sidebar bên trái, tab mặc định là Setting.
* Cấu trúc của 1 block video bao gồm:
  * Source video.
  * Description.
* User có thể chỉnh sửa width, height, background, border, opacity, radius, shadow, padding, margin của block (xem chi tiết ở [specs](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting/12571))
  * Nếu user điền link YouTube hoặc Vimeo thì họ sẽ không sửa được radius cho block (vì lý do [technical chưa xử lý được](https://ocgwp.slack.com/archives/C03RDP9AAHJ/p1665747457447689))
* User có thể resize block
  * resize gesture của video block là Free Transform,
  * Video sẽ không thay đổi ratio khi resize (xem chi tiết UI behavior tại [wireframe](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-Wireframe?node-id=6587%3A138922))
    * Video tải lên: video luôn cover size của block
    * Video Youtube, Vimeo (tham khảo wix)
* User có chỉnh sửa source của video thông qua hai hình thức: upload file hoặc dùng link
  * Link: hình thức mặc định khi chỉnh sửa source của video
    * User có thể điền link video từ YouTube, Vimeo.
      * Hiển thị message báo lỗi nếu user không điền link YouTube, Vimeo.
      * Deactivate action add file khi chưa điền input.
    * Show status processing sau khi user upload video qua url. Video cần được render trên sidebar và webfront preview trong vòng 1s.
  * Upload video:
    * Accept file format mp4, mov, avi, webm.
    * Video file size <= 50MB (video khoảng 2 phút ở chất lượng HD). Hiển thị message báo lỗi nếu user chọn file vượt quá giới hạn.
    * Show status processing và progress upload video khi user add video bằng cách upload file.
      * Trong quá trình upload user có thể đi chỉnh sửa các phần khác trên website builder.
      * Undo sẽ không revert việc upload file.
      * Hiện toast thông báo video đang được upload.
    * Sau khi upload video xong:
      * Hiện toast thông báo upload video thành công.
      * Render preview của video ở webfront và sidebar trong vòng 1s, sử dụng frame đầu tiên làm preview.
  * Nếu đã có video, user có thể remove video, khi đó preview ở setting và webfront preview sẽ trở về placeholder mặc định.
* User có thể nhập video description.
  * Tối đa 255 ký tự.
  * Hiện message báo lỗi và chặn user nhập thêm ký tự nếu vượt quá giới hạn.
* User có thể lựa chọn bật/tắt:
  * Autoplay: tự động play khi load page.
  * Show player control: hiển thị các action để buyer có thể play, pause, điều chỉnh volume, tắt bật fullscreen, tắt bật captions/subtitles (nếu có).
  * Loop: lặp lại video sau khi video kết thúc
  * Các setting vẫn sẽ giữ nguyên nếu user thay đổi source video.
* Khi user switch on custom thumbnail, user có thể chọn một ảnh thumbnail khác ngoài thumbnail mặc định của video.
  * User click Select image để mở thư viện ảnh và chọn ảnh (xem chi tiết phần thư viện ảnh ở [website builder - block - image)](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block---image/12588). Ảnh sau khi được tải sẽ cover block. Sau khi insert ảnh, user có thể remove ảnh hoặc select một ảnh mới.
  * Sau khi user insert thumbnail, show ảnh ở sidebar và storefront preview trong vòng 1s.
  * Khi user switch custom thumbnail off hoặc remove ảnh:
    * Setting: Revert ảnh về default placeholder.
    * Storefront preview: remove custom thumbnail.
  * Nếu user switch custom thumbnail off rồi sau đó bật lại thì cần revert lại trạng thái trước lúc off.
* Khi user chuyển sang mobile lần đầu tiên:
  * Width: video mặc định 100% width của column, height = auto.
  * Các setting khác về style và setting giữ nguyên
* User có thể custom thời lượng phát video bằng cách
  * Nhập thời lượng hợp lệ để custom duration
    * Thời lượng hợp lệ là nằm trong khoảng thời gian từ 0 đến hết video
    * Nhập thời lượng hợp lệ thì mới chạy video
  * Khi user custom duration thì tương ứng với việc tua video đến thời gian bắt đầu chạy được custom (không phải trim video)

**DEFAULT STATE KHI THÊM MỚI**

* Những settings mặc định khi thêm mới Block:
  * Content Source: Default video
  * Shape: Rectangle
  * Width = 50%
  * Height = Auto
  * Background = none
  * Border = none, nhưng color mặc định sẽ trỏ vào màu C4.
  * Opacity = 100%
  * Radius = 0px
  * Shadow = none
  * Padding = 0
  * Margin = 0
  * Z-Index = 0
  * Position = on hoặc off do User thả từ Inser Panel vào Webfront
  * Description = Blank
  * Auto Play = uncheck
  * Default mute = check
  * Show player control = check
  * Loop = uncheck
  * Custom thumbnail = off

## Note (optional)

* Tạm thời ẩn trường loop khi user điền link YouTube do issue về technical chưa chase được. [Slack](https://ocgwp.slack.com/archives/C2SAH41PB/p1667460949866449)

## Ideas for next updates

## Technical Note

* Ở web front, video sẽ được phủ lên bởi 1 ảnh thumbnail, user click vào ảnh thumbnail thì sẽ play video với mục đích tăng pagespeed.
  * Nếu user không tải ảnh thumbnail thì sẽ dùng ảnh mặc định mà YouTube, Vimeo, hosting service provider cung cấp.
  * Nếu user có tải ảnh thumbnail thì sẽ dùng ảnh tải lên.

## Test Cases