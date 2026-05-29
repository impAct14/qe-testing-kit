# Website Builder - Block - Social Bar

As a user (website editor/admin), I want to add a list of social icon so that my client can follow to my social network or sharing my website page on social network

## Resources

* [Wireframes](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?node-id=35819%3A347276&t=gELR8HXs3CMb8fpf-1)
* [Design](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/%5B-WB-%5D-Blocks?type=design&node-id=64354-244014&mode=design&t=2oYuM3KaprbDn2CO-11)

## Context

* Cần đọc specs [block setting](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting/12571) để hiểu structure chung của block và common setting (width, height, padding,...)

## Acceptance Criteria

* User có thể kéo thả thêm mới Block Social Bar từ Insert Panel
* Block Social Bar gồm:
  * User có thể thêm/sửa/xóa/thay đổi vị trí các Social icon
  * List các Icon Social: Facebook, Youtube, Instagram,TikTok
  * Các Icon có thể hiển thị cùng label user set cho từng loại Social network
  * User có thể khai báo method cho block là Sharing hoặc Link to
  * User có thể thiết lập các style của Icon
* Danh sách các Icon Social (support toàn bộ subdomain)
  * Facebook
    * facebook.com
    * fb.com
  * YouTube
    * youtube.\*
    * youtu.be
  * WhatsApp
    * whatsapp.cc
    * whatsapp.com
    * whatsapp.info
    * whatsapp.net
    * whatsapp.org
    * whatsapp.tv
    * wa.me
  * Instagram
    * instagram.com
    * ig.me
  * WeChat
    * servicewechat.com
    * wechat.com
    * wechat.org
    * wechatapp.com
    * weixin.qq.com
    * weixin.qq.com.cn
    * weixinconf.qq.com
    * wx.qq.com
    * wxs.qq.com
  * TikTok
    * tiktok.com
  * Sina Weibo
    * weibo.cn
    * weibo.com
    * weibocdn.com
  * QQ
    * qq.com
  * Telegram
    * t.me
    * telegram.me
    * telegram.org
  * Snapchat
    * snapchat.com
  * Amazon
    * amazon.\*
    * amzn.to
  * Discord
    * discord.gg
    * discord.com
    * discord.media
  * Twitter
    * twitter.com
    * twitter.co
    * twttr.com
  * Reddit
    * reddit.com
    * redd.it
  * Quora
    * quora.com
  * Skype
    * join.skype.com
  * Microsoft Teams
    * teams.live.com
    * teams.microsoft.com
    * teams.microsoft.us
    * teams.office.com
    * teams.office.net
    * teams.skype.com
  * LinkedIn
    * linkedin.at
    * linkedin.cn
    * linkedin.com
    * lnkd.in
  * Pinterest
    * pinterest.\*
    * pint.it
  * Line Chat
    * line.me
    * lin.ee
  * Vine
  * Tumblr
    * tumblr.com
  * Soundcloud
    * soundcloud.com
    * sndcdn.com
  * Spotify
    * spotify.com
    * spoti.fi
  * Blogger
    * blogspot.\*
    * blogger.com
    * blogblog.com
  * Slack
    * slack.com
  * Zalo
    * zalo.me
    * zaloapp.com
  * Messenger
    * m.me
    * messenger.com
    * msngr.com
  * Medium
    * medium.com
  * Mail
  * Yelp
    * yelp.com
  * Substack
    * substack.com
* Design của các icon kia xem tại đây
  * [Logo with color](https://www.figma.com/file/iWtDIFZS6GIi3OS95CIZxV/Dashboard-Shopbase-Creator?node-id=14264%3A293696)
  * [Logo with brand color](https://www.figma.com/file/iWtDIFZS6GIi3OS95CIZxV/Dashboard-Shopbase-Creator?node-id=14264%3A293838)
  * [Text logo](https://www.figma.com/file/iWtDIFZS6GIi3OS95CIZxV/Dashboard-Shopbase-Creator?node-id=14925%3A310057)
* Merchant có thể chỉnh sửa design của Social Bar. Styles chứa các thuộc tính sau
  * Các thuộc tính của 1 block cơ bản: Position, Align, Width, Height, Background, Border, Opacity, Radius, Shadow, Padding, Margin. bỏ trường Spacing
  * **Brand Color**:
    * On = hiển thị màu mặc định của Icon và label của icon theo design [Logo with brand color](https://www.figma.com/file/iWtDIFZS6GIi3OS95CIZxV/Dashboard-Shopbase-Creator?node-id=14264%3A293838). Khi brand color on thì sẽ ẩn setting custom color.
    * Off = hiển thị màu theo Color được User set trong tab Style
    * Mặc định = On khi thêm mới Block
  * **Custom color**: Khi merchant tắt setting brand color thì họ có thể set up màu cho icon và label.
    * Mặc định chọn theo màu 3 của page style, web style.
    * Sử dụng bộ Color Picker mặc định
    * Check điều kiện nếu setting "Brand Color" = Off thì hiển thị màu theo color do User set
    * Nếu "Brand Color" = On thì hiển thị màu của brand.
    * Khi user tắt Brand color rồi bật lại thì cần nhớ setting màu cũ của custom color.
  * **Shape**:
    * User có thể chọn kiểu hình cho Icon : None, Vuông, Vuông Bo, Tròn
    * Khi Shape = None -> Color đồ màu cho riêng Icon
    * Khi Shape = các value khác -> Color đổ màu cho Shape và Icon hiển thị màu trắng (âm bản)
  * **Icon align:** có 3 option left, right, center dùng để điều chỉnh align của icon trong block. Xem [design](https://www.figma.com/file/iWtDIFZS6GIi3OS95CIZxV/Dashboard-Shopbase-Creator?node-id=14163%3A291571)
  * Merchant có thể lựa chọn **Icon size**: có 3 preset kích thước cho icon
    * S = 16x16 px
    * M = 24x24 px (default)
    * L = 40x 40 px
    * Custom size: user có thể chọn size custom không thuộc bộ preset có sẵn (Range từ 16 đến 40px)
* Merchant có thể điều chỉnh content của Social bar gồm:
  * User ấn vào nút "Add social" để thêm mới Social
  * User có thể chọn method (Link to/Share), default là link to
    * Nếu method = Link to
      * User nhập Label và Link \~> tự detect là social gì và gán icon tương ứng có sẵn trong resource. Nếu không tìm thấy icon tương ứng thì gán icon default
        * Edit hoặc add mới social link có trường Label: nếu nhập text thì text đó sẽ hiển thị cạnh icon trên webfront, nếu bỏ trống thì chỉ có icon hiển thị
        * Color của label sẽ ăn theo setting như với icon
      * User có thể enable/disable sử dụng data social profile cho block (chỉ áp dụng với ShopBase Creator)
        * Switch on. Data social profile được auto-fill vào block
          * Tự detect là social gì và gán icon tương ứng có sẵn trong resource. Nếu không tìm thấy icon tương ứng thì gán icon default
          * User có thể thay đổi vị trí của từng social icon, có thể chỉnh sửa label nhưng không thể thêm, xóa, sửa social link
          * Nếu chưa có data -> hiển thị noti "Your social profile is blank. Click here to add"
        * Switch off. Remove social profile data khỏi block
        * Lưu các data đã được setting between switch on & off
    * Nếu method = sharing
      * User có thể chọn 1 social platform để sharing: Facebook, Twitter, Snapchat, Pinterest, Linkedin. (Note: Tiktok, Instagram không hỗ trợ share).
      * Trên webfront, khi web visitor nhấn vào icon > mở tab sharing link page lên social platform tương ứng
* Merchant có thể edit từng social card.
  * Merchant có thể drag & drop social, việc này đồng thời sẽ thay đổi vị trí của social icon trên webfront.
  * Merchant có thể xóa social card.
* Merchant không thể resize block icon. Xem chi tiết mô tả tại [design](https://www.figma.com/file/iWtDIFZS6GIi3OS95CIZxV/Dashboard-Shopbase-Creator?node-id=14292%3A295845)
  * User chỉ có thể chọn size đã được preset sẵn hoặc custom size trong giới hạn đã quy định ở setting panel
  * Khi user thay đổi spacing thì width của block sẽ tự thay đổi theo.
  * Khi width của block chạm tới width của parent thì các social icon sẽ xuống dòng, spacing giữa dòng trên và dòng dưới giữ theo spacing đã settings
* Những settings mặc định khi thêm mới Block:
  * Content Source:
    * 01 Item Icon Facebook
    * Show Text = Off
    * Brand Color = On
    * Open in new tab = On
  * Color: \[Màu 3\]
  * Width = Auto
  * Height = Auto
  * Background = none
  * Border = none
  * Opacity = 100%
  * Radius = 0px
  * Shadow = none
  * Padding = 0
  * Margin = 0
  * Z-Index = 0
  * Position = on hoặc off do User thả từ Inser Panel vào Webfront
  * Align = Center

## Ideas for next update

* Bổ sung thêm icon profile trên substack