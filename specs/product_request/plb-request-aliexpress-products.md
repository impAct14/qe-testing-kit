# [PLB] Request AliExpress products

**As** a merchant, **I want to** request products AliExpress products from PlusBase and get the price quickly **so that** I can sell them instantly in my store

## Wireframe

- [Main flow](https://whimsical.com/private-request-flow-4wtJa3LbyQQNE5VV6EoKBu@7YNFXnKbYpF2zD9FXNY7W)
- [Create AliExpress request](https://mockingbot.in/app/j8fvr1h0bbbknjpv7s71v395rpbwqb#screen=sB0416B46091656563955572)
- [AliExpress products - Available](https://mockingbot.in/app/j8fvr1h0bbbknjpv7s71v395rpbwqb#screen=s71AFC7F1111655172400019)
- [AliExpress products - Processing &amp; No result](https://mockingbot.in/app/j8fvr1h0bbbknjpv7s71v395rpbwqb#screen=s71AFC7F1111655172400019)

## Flow

- [Flow request product from Ali](https://whimsical.com/private-request-flow-4wtJa3LbyQQNE5VV6EoKBu@7YNFXnKbYpF2zD9FXNY7W)

## Acceptance Criteria  


- <span style="background-color: #ffffff;">Add AliExpress links </span>
    - <span style="background-color: #ffffff;">User có thể điền nhiều link AliExpress vào ô input. </span>
    - <span style="background-color: #ffffff;">Sau khi user click Add thì:</span>
        - <span style="background-color: #ffffff;">Tách từng mỗi link thành 1 request.</span>
        - <span style="background-color: #ffffff;">User có thể điền note cho từng request, note dạng plain text, tối đa 1024 ký tự.</span>
        - <span style="background-color: #ffffff;">Nếu user chỉ điền 1 link thì cần hiển thị error message báo lỗi ở ngay input "Please enter a valid AliExpress product link" (Xem [wireframe](https://mockingbot.in/app/j8fvr1h0bbbknjpv7s71v395rpbwqb#screen=sB0416B46091656563955572))</span>
        - <span style="background-color: #ffffff;">Nếu user add nhiều links thì hiển thị thông báo lỗi `Please enter a valid AliExpress product link` ở dưới request link của những link không phải AliExpress. (Xem [wireframe](https://mockingbot.in/app/j8fvr1h0bbbknjpv7s71v395rpbwqb#screen=sB0416B46091656563955572))</span>
        - <span style="background-color: #ffffff;">Nếu user paste 1 link dài thì truncate text.</span>

- <span style="background-color: #ffffff;">Sau khi add AliExpress links, user chỉ có thể send request nếu họ đã add &gt;= 1 AliExpress. </span>
    - <span style="background-color: #ffffff;">Disable action Send request nếu thoả mãn 1 trong 2 điều kiện sau:</span>  
        
        - <span style="background-color: #ffffff;">User add chưa link nào</span>
        - <span style="background-color: #ffffff;">User add &gt;=1 link nhưng không có link nào link AliExpress.</span>
    - <span style="background-color: #ffffff;">Sau khi add AliExpress link, navigate user trở về màn hình [AliExpress products](https://mockingbot.in/app/j8fvr1h0bbbknjpv7s71v395rpbwqb#screen=s66B20F97AC1656560738917)</span>

- Khi merchant send request, tiến hành crawl tất cả các product info sau: 
    - Product image
    - Product name
    - Product variants 
        - Crawl tất cả các variant available (không cần biết có bị out of stock hay không). Nếu có attribute là **Ship From** thì ko crawl về.
        - Đảm bảo hiển thị thứ tự variants đúng với trên Ali
    - Variant images
    - Variant price (Ali product cost): 
        - Cần crawl đủ variant price. Nếu crawl không đủ thì cần lấy giá variant cao nhất và set cho variant còn lại sau đó mới sử dụng công thức markup.
        - Không bao gồm discount từ Flashsales và New User Deals.
        - Chỉ lấy giá sản phẩm từ attribute **Ship from = China.**
    - Product description (Overview) 
        - Chỉ crawl ảnh + content
        - Không crawl video của product (nếu có)
    - Shipping rate: 
        - Logic crawl: crawl toàn bộ country đc config trên line Aliexpress
        - Logic show country trên SO: Các country show trên SO đảm bảo 2 dkien sau: nằm trong list country crawl và nằm trong list country support của carrier có shipping type là Plusbase standard shipping và Plusbase electronic shipping
        - Nếu sản phẩm không có lineship AliExpress Standard Shipping bất kỳ đến quốc gia được config thì check đến lineship có giá rẻ nhất có tracking number để crawl shipping rate
        - Nếu sản phẩm ko có lineship có tracking number đến bất kì quốc gia nào được config thì request sẽ vẫn ở trạng thái Processing và hệ thống bắn ticket lên FreshDesk như flow bình thường [Xử lý custom request](https://docs.ocg.to/books/shopbase-specs/page/plb-specs-xu-ly-custom-request/10777).

- Logic crawl data từ Ali:   
    
    - <span style="background-color: #fbeeb8;">Cách crawl product khi product ở các khoảng price khác nhau: </span>
        - <span style="background-color: #fbeeb8;">Các product có all variant với price &lt;= $150 =&gt; available all variants cho merchant import </span>
        - <span style="background-color: #fbeeb8;">Các product có 1 số variant &lt;= $150, 1 số variant &gt; $150 =&gt; available những variant &lt;= $150, ko cho import những variant &gt; $150</span>
        - <span style="background-color: #fbeeb8;">Các product có all variant với price &gt; $150 =&gt; request chuyển sang trạng thái **No result** và hiển thị thông báo **"This product has exceeded PlusBase's product value limit and cannot be available. Please try another link. Learn more".**(learn more link to [https://help.shopbase.com/en/article/request-aliexpress-products-in-plusbase-fvrmln/#3-c-frequently-asked-questions](https://help.shopbase.com/en/article/request-aliexpress-products-in-plusbase-fvrmln/#3-c-frequently-asked-questions))</span>
            - <span style="background-color: #fbeeb8;">SO trên Odoo sẽ auto canceled với cancel reason = high price limit</span>
        - <span style="text-decoration: line-through;">Các product có price (x) nằm trong khoảng $150 &lt; x &lt;= $300 =&gt; request vẫn ở trạng thái **Processing,** hiển thị thông báo **"Product request from AliExpress that costs over $150 will process longer &amp; up to 2-3 business days. Learn more"** (learn more link to [https://help.shopbase.com/en/article/request-aliexpress-products-in-plusbase-fvrmln/#3-c-frequently-asked-questions](https://help.shopbase.com/en/article/request-aliexpress-products-in-plusbase-fvrmln/#3-c-frequently-asked-questions))</span>  
            
            - <span style="text-decoration: line-through;">SO trên Odoo sẽ có quotation type = **Product AliExpress high price** và theo flow [xử lý custom request](https://docs.ocg.to/books/shopbase-specs/page/plb-specs-xu-ly-custom-request/10777)</span>
        - <span style="text-decoration: line-through;">Các product có price &gt; $300 =&gt; request chuyển sang trạng thái **No result** và hiển thị thông báo **"This product has exceeded PlusBase's product value limit and cannot be available. Please try another link. Learn more".**(learn more link to [https://help.shopbase.com/en/article/request-aliexpress-products-in-plusbase-fvrmln/#3-c-frequently-asked-questions](https://help.shopbase.com/en/article/request-aliexpress-products-in-plusbase-fvrmln/#3-c-frequently-asked-questions))</span>  
            
            - <span style="text-decoration: line-through;">SO trên Odoo sẽ auto canceled với cancel reason = high price limit</span>
    - Chỉ khi crawl đủ các thông tin trên thì mới chuyển trạng thái của request. Nếu không crawl đủ thì sẽ cần retry liên tục cho đến khi crawl được đủ data
    - Chỉ crawl data của sản phẩm đúng thời điểm request, khi merchant request trùng link Ali với 1 product đã được Odoo tạo sẵn thì cần so sánh data đã có sẵn và data của AliEpxress trả về:   
        
        - Nếu data có sẵn của product trên Odoo trùng với data mới chỉ khác mỗi giá của các variant =&gt; update lại giá của variant lấy theo giá mới crawl về
        - Nếu data có sẵn của product trên Odoo không trùng với data mới (VD: khác attribute value, khác variant option name,...) thì sẽ tạo product mới trên Odoo
        - Crawl lại data mới nếu các product trùng link đã được tạo ra quá 30 days. Trước 30 days thì vẫn sẽ lấy data cũ
        - Chỉ áp dụng với các product chưa có SO sent, nếu product đã có SO sent thì sẽ là logic duplicate SO như thường ([specs về duplicate quotation](https://docs.ocg.to/books/shopbase-specs/page/duplicate-and-send-quotation-automatically-in-odoo/11326))
    - Đảm bảo tốc độ và độ ổn định khi crawl info from Ali
    - Nếu link AliExpress merchant request là link đã có sẵn trên hệ thống, lấy data từ Odoo về product variants và product content (nếu có) và chỉ crawl product cost và shipping fee từ Ali
    - Nếu trong trường hợp variant Ali bị set tên variant giống nhau (VD: toàn bộ variant = as picture) thì sử dụng sku name để crawl về. Trường hơp này cần crawl đúng variant images để merchant phân biệt được
- Trong quá trình crawl sản phẩm từ AliExpress 
    - <span style="background-color: #ffffff;">Nếu link sản phẩm không tồn tại hoặc đã bị xóa, hiển thị thông báo "This product link does not exist" như [wireframe ](https://mockingbot.in/app/j8fvr1h0bbbknjpv7s71v395rpbwqb#screen=s4A5C8349111629112346312)và chuyển status của request sang "No result".  
        </span>
    - <span style="background-color: #ffffff;">Nếu link sản phẩm có từ 4 options trở lên thì sẽ hiển thị thông báo "Product can only have maximum 3 options and 500 variants. Learn more". Link **Learn more** sẽ direct đến helpdoc [https://help.shopbase.com/en/article/request-aliexpress-products-in-plusbase-fvrmln/ ](https://help.shopbase.com/en/article/request-aliexpress-products-in-plusbase-fvrmln/) </span>
    - <span style="background-color: #ffffff;">Trong những trường hợp còn lại status của request sẽ là "Processing"</span>
        - <span style="background-color: #fbeeb8;"><span class="--mb--rich-text" data-boldtype="0"><span style="background-color: #ffffff;"> Trong màn hình request detail, show loading spinner và text như [wireframe](https://mockingbot.in/app/j8fvr1h0bbbknjpv7s71v395rpbwqb#screen=s4A5C8349111629112346312)</span></span></span>
        - <span style="background-color: #ffffff;"><span class="--mb--rich-text" data-boldtype="0">Trong màn hình [request list](https://mockingbot.in/app/j8fvr1h0bbbknjpv7s71v395rpbwqb#screen=s66B20F97AC1656560738917), show loading spinner và text như [wireframe](https://mockingbot.in/app/j8fvr1h0bbbknjpv7s71v395rpbwqb#screen=s66B20F97AC1656560738917)</span></span>

- Sau khi crawl thông tin xong từ AliExpress 
    - Chuyển trạng thái của request sang "Available"
    - Update các product info vào các vị trí sau: 
        - Request detail trên Dashboard
        - Product info trên Odoo
        - Quotation trên Odoo.
    - <span style="background-color: #ffffff;">Khi đã có đầy đủ các thông tin từ AliExpress, **update shipping rate** theo công thức: <span style="text-decoration: line-through;">([link công thức markup](https://docs.google.com/spreadsheets/d/1YvCDY7GK3sLtTu07Uq_dFiVCclXXLAe0_st2hNRyyQ4/edit#gid=1753475591))</span></span>
        - <span style="background-color: #ffffff;">Product cost trên báo giá AliExpress của PlusBase = Ali product cost: không bao gồm discount từ Flashsales và New User Deals.</span>
        - <span style="background-color: #ffffff;">First item ship = Ali Standard Shipping + X + Y (X là 1 con số để làm trón giá Ali Standard Shipping lên số nguyên dương gần nhất).</span>
            - <span style="background-color: #ffffff;">X, Ali Standard Shipping là $2.4 thì X sẽ bằng 0.6.</span>
            - <span style="background-color: #ffffff;">Y = 0.99, cần config được con số này trên consul.</span>
            - <span style="background-color: #ffffff;">VD nếu phí ship theo line Ali Standard Shipping đến Mỹ = $2.4 thì phí ship hiển thị trên báo giá AliExpress của PlusBase = $2.4 + $0.6 + $0.99 = $3.99. </span>
        - <span style="background-color: #ffffff;">Additional item ship additional item ship = (first item ship + 0.01)/2 + 0.01. VD nếu Ship first item = $3.99 thì additional item sẽ là $2.0.</span>

- Các product từ Ali sau khi được cập nhật trạng thái `Available` thì merchant có thể view product detail với đầy đủ các thông tin như 1 Private Request hoàn chỉnh và có thể import to store 
    - Show icon info ở product cost và shipping fee, hover vào thì sẽ hiện tooltip như [wireframe](https://mockingbot.in/app/j8fvr1h0bbbknjpv7s71v395rpbwqb#screen=s71AFC7F1111655172400019).
    - Với các product được crawl từ Ali và được update sang status Available, UI của product detail sẽ được update để aware merchant đây là các thông tin từ Ali không phải từ PlusBase.

- <span style="background-color: #ffffff;">Với 1 request AliExpress sẽ cần có các thông tin sau: </span>
    - **Product cost:** giá crawl từ price của AliExpress
    - **Selling Price** = Product cost x 3 
        - Làm tròn 2 chữ số thập phân = xx.99
    - **Compare at price** = 130% Selling Price   
        
        - Không hiển thị trong dashboard mà hệ thống cần tự tính dựa trên Selling Price của từng variant
        - Sẽ update dựa trên Selling Price thực tế merchant set khi [Import to store](https://docs.ocg.to/books/shopbase-specs/page/plb-specs-update-import-list-to-have-markup-shipping-option-for-merchant/10774)
        - Đảm bảo khi product được import to store sẽ được apply giá trị Compare at price vào product admin
    - **Profit margin** **= Selling price - Product Cost - processing fee - payment fee (if have any)**  
        
        - Processing fee = (Selling price - Product cost - payment fee) \* y% (y config in Hive) (y được [dynamic dựa trên processing rate](https://docs.ocg.to/books/shopbase-specs/page/plb-set-product-level-dynamic-processing-fee/10678) được quy định cho từng product)
        - Payment fee = (selling price + shipping cost) \* x% (default x = 3)
        - Shipping fee default sẽ là giá First item fee được sử dụng trong công thức sẽ là giá ship đi United States ([công thức tính shipping fee](https://docs.ocg.to/books/shopbase-specs/page/plb-update-cong-thuc-tinh-shipping-fee/12284)) 
            - Khi merchant thay đổi shipping country thì shipping fee trong công thức tính profit margin sẽ được update dựa trên giá ship đi country đó
        - Profit margin sẽ thay đổi tuỳ thuộc vào từng variant merchant select
        - Khi product được set up flash sales ([specs về flashsales in catalog](https://docs.ocg.to/books/shopbase-specs/page/flashsales-in-catalog/11309)), update tính toán lại profit margin với basecost được flashsales (x\_plusbase\_discounted\_base\_cost, model: product.template)
        - VD cách tính Profit margin: 
            - Selling price = 15.99
            - Cost = 5.99
            - Shipping cost = 6.99 (First item fee đi US)
            - Processing fee = (15.99 - 5.99 - payment fee)\*4% = 0.37
            - Payment fee = (15.99 + 6.99)\*3% = 0.69
    - <span style="background-color: #bfedd2;">Thông tin về ETA delivery time của product sẽ theo logic của [ETA delivery time PLB](https://docs.ocg.to/books/shopbase-specs/page/plb-eta-delivery/10816)</span>

- Sau khi sản phẩm Ali đã có báo giá, thực hiện update thông tin product trong private request của merchant và product trong store: 
    - <span style="background-color: #ffffff;">Update UI của product AliExpress sang UI của custom request ([specs về custom request detail](https://docs.ocg.to/books/shopbase-specs/page/plb-custom-request-detail/12620))</span>
    - Override PLB product info vào trong store merchant và trong private request 
        - Update basecost
        - Update shipping fee
        - Update variants
    - Nếu variants của PlusBase product khác với Ali product =&gt; update variants trong store merchant với variant của PlusBase product
    - Disable các variant cũ của Ali product mà PlusBase product không có trên site của merchant 
        - Thực hiện check variant có đang được tick chọn **Based on** hay không ([specs về báo giá theo variant](https://docs.ocg.to/books/shopbase-specs/page/bao-gia-theo-variant/9364))
        - Khi tick based on và add variants vào tab **Variants** thì sẽ chỉ hiển thị các variant được add trên storefront của merchant
        - Các variants không được add vào tab **Variants** trong quotation thì sẽ bị disable ở storefront

## Test cases

Aliexpres product

- TD: [https://docs.ocg.to/books/qa---test-design/page/aliexpress-product/13700](https://docs.ocg.to/books/qa---test-design/page/aliexpress-product/13700)
- TC: [https://test-hub.ocg.to/admin/th/case/?q=&amp;module\_\_pk\_\_exact=1258](https://test-hub.ocg.to/admin/th/case/?q=&module__pk__exact=1258)

Optimize pricing

- Test design: [https://docs.ocg.to/books/qa---test-design/page/optimize-pricing/12667](https://docs.ocg.to/books/qa---test-design/page/optimize-pricing/12667)
- Test case: [https://test-hub.ocg.to/admin/th/case/?module\_\_pk\_\_exact=1299&amp;include\_submodules=1](https://test-hub.ocg.to/admin/th/case/?module__pk__exact=1299&include_submodules=1)