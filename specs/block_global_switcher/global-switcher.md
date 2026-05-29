# Global Switcher

As a merchant, I want to sell in multiple currencies & language so that my customers can have the localized shopping experience and I will get more sales

## Resources

* [Wireframes](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/DP-Dashboard-%26-Web-Builder-Wireframe?node-id=25544%3A326881&t=kGV4dl8bzBX5y5vM-4)
* [Design](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/%5B-WB-%5D-Blocks?type=design&node-id=64365-267000&mode=design&t=3ostMYRfxy7xTZrW-11)
* Cần nắm được tổng quát [block setting](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block-setting/12571), [block insert,](https://docs.ocg.to/books/shopbase-specs/page/website-builder---system---insert-sections-blocks-to-web-builder/12516) [block resize](https://docs.ocg.to/books/shopbase-specs/page/website-builder---block---size-resize-the-block/12355)
* **==Update Oct 2023:==**
  * Update feature [Shopbase Global](/doc/shopbase-global-VZoIApZotk) 
  * Trello task: <https://trello.com/c/7gkFC9aK>
  * [Design](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/Website-Builder?type=design&node-id=56859%3A365997&mode=design&t=I1Qqdae0OE3XSlZS-1)

## Acceptance Criteria

**==Update Oct 2023:==**

* Update feature [Shopbase Global](/doc/shopbase-global-VZoIApZotk) 
* Trello task: <https://trello.com/c/7gkFC9aK>
* [Design](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/Website-Builder?type=design&node-id=56859%3A365997&mode=design&t=I1Qqdae0OE3XSlZS-1)
  * Bản design làm cho full case nhưng tính năng cần fix sớm nên sẽ ko theo đủ flow trong design này
* Tại storefront, khi click vào nút Global switch hiển thị pop up cho phép buyer thay đổi lựa chọn cho 3 trường: Country - Language - Currency
* Tại web-builder, seller có thể chỉnh sửa design của block. Setting bar của block thay đổi như sau
  * Bỏ toàn bộ phần setting content do ko còn sử dụng đc cho logic mới
  * Bỏ switch show icon phần setting design
  * Thêm cài đặt hiển thị, cho user lựa chọn 1 trong 2 options:
    * Icon with text → hiển thị đủ <Flag> | <Language> | <Currency>
    * Icon only → nút global switch chỉ hiển thị duy nhất lá cờ


---

* Gồm 2 phần Switcher và Disclosure. Click vào Swicher > hiển thị Disclosure
* Được đồng bộ về cấu hình style, settings của block trên tất cả các page của site

  \
  * Các thay đổi trên một page bất kỳ sẽ được đồng thời cập nhật cho tất cả các page khác

**SETTING**

* Merchant có thể chỉnh sửa được Style của block: bao gồm các setting chung của 1 block & Theme setting (cơ chế mới đang update)
* Merchant có thể chỉnh sửa được Setting của block. Setting được chia ra thành 3 khu vực
  * **General:** Setting chung, merchant có thể lựa chọn hiển thị Language hoặc Currency hoặc hiển thị Both (Defaul)
  * **Switcher:** Setting cho phần Switcher
    * Format: `Globe icon` `Currency name Currency code (Currency symbol)` -  `Language full name (Language shortname)`
    * Globe icon: setting hiển thị hoặc không hiển thị (nằm ở ngoài cùng bên trái)
    * Currency label: setting label gồm các thành phần nào: currency name, code, symbol
      * Mặc định checked currency code
      * Đồng bộ trong cả switcher & disclosure
    * Language label: setting label gồm các thành phần nào: Full name or Short Name [(ISO-639 code)](https://cloud.google.com/translate/docs/languages) or Both
      * Mặc định Both
      * Đồng bộ trong cả switcher & disclosure
  * **Disclosure:** Setting cho phần Disclosure
    * Merchant có thể setting style: dạng pop-up hoặc dropdown (default). Giữ hiển thị Disclosure khi user switch style
    * Chỉ đóng disclosure khi click vào switcher hoặc button Done
* Trong disclosure, các currency option được load từ Primary & Other market trong [Global setting](https://docs.ocg.to/books/shopbase-specs/page/multiple-currencies/10017)
* Trong disclosure, các language option được load từ Supported Language trong [Language setting](https://docs.ocg.to/books/shopbase-specs/page/website-builder---website-settings---language-setting/13777)

**RESIZE**

* Follow concept giống account block, card block (có thể fix không cho resize hoặc resize dạng fix ratio như icon) nhờ designer tính thêm

**TRÊN STOREFRONT** (buyer interaction)

* Currency: dựa theo buyer IP -> detect buyer country/region
  * Dựa theo [Global setting](https://docs.ocg.to/books/shopbase-specs/page/multiple-currencies/10017), từ country/region -> detect & select currency tương ứng -> hiển thị website theo currency được chọn
  * Nếu buyer country/region chưa được setup trong [Global setting](https://docs.ocg.to/books/shopbase-specs/page/multiple-currencies/10017) -> detect & select primary market's currency (chính là store currency trong general setting) -> hiển thị website theo currency được chọn
* Language: dựa theo buyer IP -> detect buyer country/region
  * Từ country/region -> detect & select language tương ứng

    ```CSS
    Afghanistan    ps
    Åland Islands    
    Albania    sq
    Algeria    ar
    Andorra    ca
    Angola    pt
    Anguilla    
    Antigua & Barbuda    
    Argentina    es
    Armenia    hy
    Aruba    
    Australia    en
    Austria    de,hr,hu
    Azerbaijan    
    Bahamas    en
    Bahrain    ar
    Bangladesh    bn
    Barbados    en
    Belarus    be,ru
    Belgium    nl,fr,de
    Belize    en
    Benin    fr
    Bermuda    
    Bhutan    
    Bolivia    
    Bosnia    
    Botswana    en
    Bouvet Island    
    Brazil    pt
    British Indian Ocean Territory    
    British Virgin Islands    
    Brunei    ms,en
    Bulgaria    bg
    Burkina Faso    fr
    Burundi    fr
    Cambodia    km
    Cameroon    en,fr
    Canada    en,fr
    Cape Verde    pt
    Caribbean Netherlands    
    Cayman Islands    
    Central African Republic    fr
    Chad    ar,fr
    Chile    es
    China    zh-CN,zh-TW
    Christmas Island    
    Cocos (Keeling) Islands    
    Colombia    es
    Comoros    ar
    Congo (DRC)    
    Congo (Republic)    
    Cook Islands    
    Costa Rica    es
    Croatia    hr
    Cuba    es
    Curaçao    
    Cyprus    el,tr
    Czech Republic    cs,sk
    Denmark    da
    Djibouti    ar,fr
    Dominica    en
    Dominican Republic    es
    East Timor    pt
    Ecuador    es
    Egypt    ar
    El Salvador    es
    Equatorial Guinea    fr,pt,es
    Eritrea    
    Estonia    et
    Ethiopia    am
    Falkland Islands (Islas Malvinas)    
    Faroe Islands    
    Fiji    en
    Finland    fi,sv
    France    fr
    French Guiana    
    French Polynesia    
    French Southern Territories    
    Gabon    fr
    Gambia    en
    Georgia    ka
    Germany    de
    Ghana    en
    Gibraltar    
    Greece    el
    Greenland    
    Grenada    en
    Guadeloupe    
    Guatemala    es
    Guernsey    
    Guinea    fr
    Guinea-Bissau    pt
    Guyana    en
    Haiti    fr,ht
    Heard & McDonald Islands    
    Honduras    es
    Hong Kong    
    Hungary    hu
    Iceland    is
    India    hi,en
    Indonesia    id
    Iran    fa
    Iraq    ar
    Ireland    en,ga
    Isle of Man    
    Israel    
    Italy    it
    Ivory Coast    fr
    Jamaica    en
    Japan    ja
    Jersey    
    Jordan    ar
    Kazakhstan    ru
    Kenya    en
    Kiribati    en
    Kosovo    sq,sr
    Kuwait    
    Kyrgyzstan    ru
    Laos    lo
    Latvia    lv
    Lebanon    ar
    Lesotho    en
    Liberia    en
    Libya    ar
    Liechtenstein    de
    Lithuania    lt
    Luxembourg    fr,de
    Macau    
    Macedonia (FYROM)    
    Madagascar    fr,mg
    Malawi    en
    Malaysia    ms
    Maldives    
    Mali    fr
    Malta    en
    Martinique    
    Mauritania    ar
    Mauritius    en
    Mayotte    
    Mexico    es
    Moldova    ro
    Monaco    fr
    Mongolia    mn
    Montenegro    sq,sr
    Montserrat    
    Morocco    ar
    Mozambique    pt
    Myanmar    
    Namibia    en
    Nauru    en
    Nepal    
    Netherlands    nl
    Netherlands Antilles    
    New Caledonia    
    New Zealand    en
    Nicaragua    es
    Niger    fr
    Nigeria    en,ha
    Niue    
    Norfolk Island    
    North Korea    ko
    Norway    no
    Oman    ar
    Pakistan    en,ur
    Palestine    ar
    Panama    es
    Papua New Guinea    en
    Paraguay    es
    Peru    es
    Philippines    en
    Pitcairn Islands    
    Poland    pl
    Portugal    pt
    Qatar    ar
    Réunion    
    Romania    ro
    Russia    ru,uk
    Rwanda    en,fr
    Samoa    en
    San Marino    it
    São Tomé & Príncipe    
    Saudi Arabia    ar
    Senegal    fr
    Serbia    sr
    Seychelles    en,fr
    Sierra Leone    en
    Singapore    en,ms
    Sint Maarten    
    Slovakia    bg,cs,de,pl
    Slovenia    
    Solomon Islands    en
    Somalia    ar
    South Africa    af,en
    South Georgia & South Sandwich Islands    
    South Korea    ko
    South Sudan    en
    Spain    es
    Sri Lanka    
    St. Barthélemy    
    St. Helena    
    St. Kitts & Nevis    
    St. Lucia    
    St. Martin    
    St. Pierre & Miquelon    
    St. Vincent & Grenadines    
    Sudan    ar,en
    Suriname    nl
    Svalbard & Jan Mayen    
    Swaziland    
    Sweden    sv
    Switzerland    fr,de,it
    Syria    ar
    Taiwan    
    Tajikistan    
    Tanzania    en
    Thailand    th
    Togo    fr
    Tokelau    
    Tonga    en
    Trinidad & Tobago    
    Tunisia    
    Turkey    tr
    Turkmenistan    
    Turks & Caicos Islands    
    Tuvalu    uk
    U.S. Outlying Islands    
    Uganda    en
    Ukraine    uk
    United Arab Emirates    ur
    United Kingdom    ar
    United States    en
    Uruguay    es
    Uzbekistan    uz
    Vanuatu    en,fr
    Vatican City    it
    Venezuela    es
    Vietnam    vi
    Wallis & Futuna    
    Western Sahara    
    Yemen    ar
    Zambia    en
    Zimbabwe    
    ```
  * Từ language detect được -> check xem language có được support hiển thị trên website (dựa theo [Language setting supported language)](https://docs.ocg.to/books/shopbase-specs/page/website-builder---website-settings---language-setting/13777)
    * Nếu language được support > hiển thị website theo language được chọn
    * Nếu language không được support -> detect & select Default language trong [Language setting](https://docs.ocg.to/books/shopbase-specs/page/website-builder---website-settings---language-setting/13777)-> hiển thị website theo language được chọn
  * Buyer có thể lựa chọn hiển thị website theo các currency & language được support trong block global switcher (đồng bộ tất cả các page)

    \


## QE

Test design: <https://docs.ocg.to/books/qa---test-design/page/new-ecom---global-switcher-setting-language/13763>

## Note

* Theme NE: Block GS ở `Thankyou page (Order status page)` và `order-history page` vẫn switch currency được -> expect không cho switch. PM confirmed không cần xử lý luôn do:
  * Hiện tại template không build block Global Switcher (GS) tại trang `Thankyou` -> issue xảy ra chỉ khi Merchant kéo vào
  * Với trang `Order history` thì vẫn đang có issue tất cả các order chỉ hiển thị theo 1 currency đã chọn của theme (mặc dù các order có checkout currency khác nhau) -> Đến nay vẫn chưa có claim gì từ khách hàng -> không có impact lớn cần xử lý luôn
  * Nếu sau này có buyer/seller claim vì issue này  sẽ xử lý sau.
  * [Thread](https://ocgwp.slack.com/archives/CLA37QKFC/p1680769525108709)