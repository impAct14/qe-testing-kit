# [PLB Specs] Set up shipping fee for products

### UserStory

- Story 
    - **As** a merchant
    - **I want to** be able to make changes to product from Catalog and Private request before importing to my store
    - **So That** these products are ready to sell

### Solution

- Todo 
    - Update luồng edit products trong import list để có thể set giá, set tên variants và chỉnh sửa shipping fee
    - Update công thức tính profit trong import list để hiển thị đúng profit merchant có thể nhận được từ product sau khi đã trừ product cost và shipping fee chênh lệch
    - Update checkout flow để ghi nhận phần markup shipping fee merchant thay đổi khi import product vào store
    - Update công thức tính profit của order khi có thay đổi về shipping fee
- Wireframe 
    - [Import list](https://mockingbot.in/app/j8fvr1h0bbbknjpv7s71v395rpbwqb#screen=s9AAEBED2291633796803250)
        - [Action select all](https://mockingbot.in/app/j8fvr1h0bbbknjpv7s71v395rpbwqb#screen=s430BCABF021633977105906)
        - [Edit variants](https://mockingbot.in/app/j8fvr1h0bbbknjpv7s71v395rpbwqb#screen=s143117441A1633978543341)

### Acceptance Criteria:

- Shipping setting sẽ là 1 setting nằm riêng biệt không nằm trong block product 
    - Khi merchant sử dụng [import list](https://docs.ocg.to/books/shopbase-specs/page/plb-build-catalog-in-dashboard/10770) để review product trước khi import to store, merchant có thể set up custom shipping fee
    - Set up shipping sẽ ở dạng direct to new menu **Shipping settings**
    - Khi có sự thay đổi từ set up shipping sẽ được reflect trực tiếp lên các product trong list để merchant view được các thay đổi (VD: shipping fee từ default =&gt; custom)
- Khi merchant lựa chọn set up shipping ở trong import list hoặc product page, direct merchant đến trang Shipping settings ([see wireframe](https://www.figma.com/file/688eInaA7AwXFvm8pKODti/PlusBase-Dashboad-Wireframe?node-id=552%3A8598))  
    
    - Merchant có thể set up các shipping fee dựa trên các zones   
        
        - Zone name cho phép điền free text
        - Country list được add vào 1 zone không thể bị trùng lặp nếu đã add country A vào zone 1 thì zone 2 không thể add nữa
        - Country list sẽ listing tất cả các country mà Odoo đang support
    - <span style="background-color: #fbeeb8;">Merchant có thể enable/disable các line ship trong zone</span>
        - <span style="background-color: #fbeeb8;">Thêm block Shipping method trong từng zone</span>
        - <span style="background-color: #fbeeb8;">Field Name là Shipping group lấy từ Odoo</span>
        - <span style="background-color: #fbeeb8;">Khi thêm hoặc xóa bớt shipping group trên Odoo sẽ sync up trên block setting</span>
        - <span style="background-color: #fbeeb8;">Mỗi line ship đều có status enable/disable</span>
        - <span style="background-color: #fbeeb8;">Bổ sung thêm <span style="text-decoration: line-through;">msg noti cho merchant khi có action disable lần đầu tiên</span> tool tip trên Shipping name `Shipping disable won't be shown in checkout! After this action, if any products have no shipping, we will show Plusbase default shipping`</span>
        - <span style="background-color: #fbeeb8;">Với mỗi zone khi đang enable tối thiểu phải có 1 line enable. </span>
            - <span style="background-color: #fbeeb8;">Trường hợp merchant off đến line ship cuối cùng thì noti merchant msg `You must enable at least one shipping method `</span>
        - <span style="background-color: #fbeeb8;">Trong trường hợp merchant có action disable line ship, sau action trên, nếu product không có shipping thỏa mãn-&gt; thì check out vẫn enable các shipping plb đã đc config.</span>
        - <span style="background-color: #fbeeb8;">Với các data cũ default là enable all các line</span>
    - Default tạo sẵn 3 zones: United States, Europe (bao gồm tất cả các nước châu Âu) và Rest of the world (bao gồm tất cả các nước còn lại)   
        
        - United States bao gồm 62 states
        - Europe bao gồm: (đây là list tất cả country của EU và cần ẩn các country mà không nằm trong các shipping methods của Odoo) 
            - Hungary
            - Belarus
            - Austria
            - Serbia
            - Switzerland
            - Germany
            - Holy See
            - Andorra
            - Bulgaria
            - United Kingdom
            - France
            - Montenegro
            - Luxembourg
            - Italy
            - Denmark
            - Finland
            - Slovakia
            - Norway
            - Ireland
            - Spain
            - Malta
            - Croatia
            - Ukraine
            - Moldova
            - Monaco
            - Liechtenstein
            - Poland
            - Iceland
            - San Marino
            - Bosnia and Herzegovina
            - Albania
            - Lithuania
            - North Macedonia
            - Slovenia
            - Romania
            - Latvia
            - Netherlands
            - Russia
            - Estonia
            - Belgium
            - Czech Republic (Czechia)
            - Greece
            - Sweden
            - Portugal
        - Rest of the world: nhóm tất cả các nước còn lại vào 1 shipping zone (chỉ bao gồm các country mà được config trong shipping methods trên Odoo)
    - Default hiển thị tất cả các shipping method thuộc shipping group đang support và được set up trong Odoo ([specs về multiple shipping](https://docs.ocg.to/books/shopbase-specs/page/plb-multiple-shipping/12288)) trong các zone đã tạo sẵn hoặc khi merchant tạo zone mới
    - Merchant có thể edit hoặc add rate mới cho các shipping zone: 
        - Khi merchant edit chỉ cho phép merchant set up giá ship dựa trên item based rate với 2 giá trị   
            
            - First item
            - Each additional item
            - Default currency = USD
        - Khi edit/add rate mới thì sẽ được lựa chọn các shipping method được cấu hình sẵn (VD: Eco, Standard, Fast...)
        - Merchant có thể chọn apply giá ship cho all products, hoặc filter các product được chọn, hoặc tạo ra các exclusion

#### Ideas for update later 

- Merchant có thể select 1 hoặc nhiều country để set 1 mức shipping fee nhất định 
    - Show toàn bộ country mà tất cả các shipping group đang support và được set up trong Odoo ([specs về multiple shipping](https://docs.ocg.to/books/shopbase-specs/page/plb-multiple-shipping/12288))
    - Count toàn bộ số country support và show **xx destinations available** (chỉ là dạng text, không thay đổi giá trị khi merchant select các country)
    - Show toàn bộ shipping group available và đã được set up cho product Odoo
    - Merchant có thể select nhanh các shipping set đã được recommend sẵn (specs về shipping set in Odoo)   
        
        - Không required chọn shipping set
        - Khi merchant select 1 shipping set, auto fill tất cả các giá trị của set có sẵn vào các shipping group tương ứng
        - Merchant có thể custom lại các preset đã chọn và khi save lại thì hệ thống sẽ ghi nhận giá trị được custom là Custom set
- Merchant có thể tạo ra nhiều shipping set đến nhiều nhóm quốc gia khác nhau 
    - Khi merchant lựa chọn **Add another set** thì các set được tạo ra trước đó sẽ được auto collapsed
    - Merchant không thể chọn country đã được set up shipping từ trước (không hiển thị trong list country)
- Merchant có thể chọn các option apply giá ship đã set cho 3 trường hợp sau: 
    - **Apply to all products:** tất cả product trong store đã có sẵn và tất cả các product được added to store từ catalog/private request/AliEpxress product đều sẽ ăn theo giá trị shipping fee đã set cho các quốc gia đó
    - **Only apply to products after saving:** chỉ áp dụng giá trị shipping fee đã set cho các product trong import list đang có và các product sau đó được import vào store. Các product đã tạo ra trước đó không bị ảnh hưởng
    - **Only apply to product in this list:** chỉ áp dụng giá trị shipping fee đã set cho các product trong import list đang có

Test design / Test case:

TD: [https://docs.ocg.to/books/qa---test-design/page/allow-merchant-to-config-multiple-shipping-in-import-list-and-product-page/12732](https://docs.ocg.to/books/qa---test-design/page/allow-merchant-to-config-multiple-shipping-in-import-list-and-product-page/12732)

TC: [https://test-hub.ocg.to/admin/th/case/?module\_\_pk\_\_exact=1359&amp;include\_submodules=1](https://test-hub.ocg.to/admin/th/case/?module__pk__exact=1359&include_submodules=1)

---

# [PLB] Multiple shipping

## User story

- As an Ops member, I want to add the multiple shippings for merchant, buyer

## Wireframes

- Odoo-setting shipping group [https://mockingbot.in/app/nui7zi2ugoksb81827tr69m1jzrkl#screen=s1A305349BB1655177867222](https://mockingbot.in/app/nui7zi2ugoksb81827tr69m1jzrkl#screen=s1A305349BB1655177867222)
- Odoo- create shipping group [https://mockingbot.in/app/nui7zi2ugoksb81827tr69m1jzrkl#screen=sFB9DF6B1A41656560688669](https://mockingbot.in/app/nui7zi2ugoksb81827tr69m1jzrkl#screen=sFB9DF6B1A41656560688669)
- Checkout nhiều line ship: 
    - 1 page checkout: [https://mockingbot.in/app/7srzo751u8gkexn8ytamebje09wwkq#screen=s7C7B4BAB821610614033759](https://mockingbot.in/app/7srzo751u8gkexn8ytamebje09wwkq#screen=s7C7B4BAB821610614033759)
    - 3 steps checkout:   
        [https://mockingbot.in/app/7srzo751u8gkexn8ytamebje09wwkq#screen=sFEFFC810471610616080925](https://mockingbot.in/app/7srzo751u8gkexn8ytamebje09wwkq#screen=sFEFFC810471610616080925)
- Tool tip noti merchant set up freeship: [https://mockingbot.in/app/j8fvr1h0bbbknjpv7s71v395rpbwqb#screen=s87943716E81659424919175](https://mockingbot.in/app/j8fvr1h0bbbknjpv7s71v395rpbwqb#screen=s87943716E81659424919175)
- <span style="text-decoration: line-through;">Import to store, edit shipping fee: [https://www.figma.com/file/ZNRyN1tqHLbwr3FQCmm4Sp/Plusbase-Dashboard?node-id=0%3A1765](https://www.figma.com/file/ZNRyN1tqHLbwr3FQCmm4Sp/Plusbase-Dashboard?node-id=0%3A1765)</span>
- <span style="text-decoration: line-through;">Product detail, edit shipping : [https://mockingbot.in/app/j8fvr1h0bbbknjpv7s71v395rpbwqb#screen=sBE5A4496B71655178507586](https://mockingbot.in/app/j8fvr1h0bbbknjpv7s71v395rpbwqb#screen=sBE5A4496B71655178507586)</span>
- <span style="text-decoration: line-through;">Show shipping catalog/private request: [https://mockingbot.in/app/j8fvr1h0bbbknjpv7s71v395rpbwqb#screen=sCAF012CCCA1629115163894](https://mockingbot.in/app/j8fvr1h0bbbknjpv7s71v395rpbwqb#screen=sCAF012CCCA1629115163894)</span>

## Context

- Hiện tại checkout chỉ show 1 line ship duy nhất là standard, mặc dù mình có các line ship nhanh hơn nhưng chưa show cho buyers.
- Show nhiều line ship cho buyer -&gt; hiển thị rõ ràng thời gian ship để buyer aware được thời gian shipping
- Giảm disputes

<div bis_size="{"x":0,"y":1555,"w":0,"h":0,"abs_x":1,"abs_y":1750}" class="pointer-container" id="bkmrk-%C2%A0"><div bis_size="{"x":0,"y":1555,"w":0,"h":0,"abs_x":1,"abs_y":1750}" class="pointer anim is-page-editable"><svg bis_size="{"x":0,"y":1555,"w":0,"h":0,"abs_x":1,"abs_y":1750}" class="svg-icon" data-icon="link" role="presentation" viewbox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"></svg><div bis_size="{"x":0,"y":1555,"w":0,"h":0,"abs_x":1,"abs_y":1750}" class="input-group inline block"> <button class="button outline icon" data-clipboard-target="#pointer-url" title="Copy Link" type="button"><svg bis_size="{"x":0,"y":1555,"w":0,"h":0,"abs_x":1,"abs_y":1750}" class="svg-icon" data-icon="copy" role="presentation" viewbox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"></svg></button></div><svg bis_size="{"x":0,"y":1555,"w":0,"h":0,"abs_x":1,"abs_y":1750}" class="svg-icon" data-icon="edit" role="presentation" viewbox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"></svg></div></div>## Acceptance criteria

- **Ops config ship trên Odoo**
    - <span style="text-decoration: line-through;">Đánh dấu line ship là Fast shipping</span>
        - <span style="text-decoration: line-through;">Trên shipping method Odoo ([Config -&gt; Shipping method](https://erp-fulfillment.shopbase.com/web#action=427&model=delivery.carrier&view_type=list&cids=&menu_id=245)) thêm option chọn buyer shipping method</span>
        - <span style="text-decoration: line-through;">Lưu log action trên shipping detail <hanhnguyen1@beeketing.net> set Fast shipping true-&gt; false</span>
    - <span style="text-decoration: line-through;">Các shipping được setting Fast shipping được hiểu là line ship nhanh, các line còn lại là standard shipping</span>
        - <span style="text-decoration: line-through;">Trong trường hợp data cũ, buyer shipping method= null -&gt; hiểu là standard shipping</span>
    - <span style="background-color: #fbeeb8;">(1) shipping method - (1) shipping group </span>
    - <span style="background-color: #fbeeb8;">(1) shipping method - (1) shipping display name </span>
    - <span style="background-color: #fbeeb8;">Shipping group (required) dạng dropdown list</span>
        - <span style="background-color: #fbeeb8;">Shipping group sẽ được config trên menu Shipping group (Config -&gt; Shipping group)</span>
        - <span style="background-color: #fbeeb8;">Shipping group gồm có shipping group name</span>
        - <span style="background-color: #fbeeb8;">Shipping group name required, unique</span>
    - <span style="background-color: #fbeeb8;">Display name dạng text (required)</span>
    - <span style="background-color: #fbeeb8;">Ops config shipping group và display name</span>
- **Với buyer**
    - Show nhiều line ship trên storefront 
        - Chỉ apply với các store plusbase
        - <span style="background-color: #fbeeb8;">Logic show shipping cho buyer như sau</span>
            - <span style="background-color: #fbeeb8;">(1) product được config nhiều line ship, mỗi line ship có thể thuộc các shipping group khác nhau và có display name khác nhau</span>
            - <span style="background-color: #fbeeb8;">Show shipping method trên storefront</span>  
                
                - <span style="background-color: #fbeeb8;">Nếu shipping method có cùng group, trùng display name -&gt; show line rẻ nhất</span>
                - <span style="text-decoration: line-through;"><span style="background-color: #fbeeb8;">Nếu shipping method có cùng group, khác display name -&gt; show tất cả các line thỏa mãn</span></span>
                - <span style="background-color: #fbeeb8;">Shipping name show trên storefront là display name config trên shipping method</span>
                - <span style="background-color: #fbeeb8;">Khi display name thay đổi trên odoo -&gt; trên storefront cũng đc update. </span>
                - <span style="background-color: #fbeeb8;">Nếu buyer checkout gồm nhiều product -&gt; check list shipping thỏa mãn theo từng product-&gt;check các shipping method group trùng nhau giữa các product-&gt; group theo group shipping -&gt; lấy line ship rẻ nhất theo group và show display\_name trên storefront</span>
        - Hiển thị ETA tương ứng cho từng line ship theo specs [ETA delivery](https://docs.ocg.to/books/shopbase-specs/page/plb-eta-delivery/10816)
        - Checkout show toàn bộ các lineship theo specs checkout flow
- **Handle các data cũ, merchant chưa markup**
    - Show line ship mới với tất cả các store cũ, mới
    - Nếu seller đã markup shipping -&gt; default markup line Standard.
    - Nếu seller chưa markup -&gt; hiển thị giá ship báo giá khi chưa markup 
        - Khi view shipping, edit shipping... đều hiển thị giá ship mình báo giá khi chưa markup
- **Hanlde case merchant setting freeship**
    - <span style="background-color: #fbeeb8; color: #000000;">Update: không apply free ship cho order chỉ có line Fast </span>
    - Case 1: Checkout product đươc config line Standard và các line khác
        
        
        - Chỉ apply free ship với Standard, các line khác show giá như cũ
    - Case 2: Checkout product không được config line Standard
        
        
        - Không apply free ship
    - Case 3: Checkout nhiều product gồm product có line Standard và product có line Fast
        
        
        - Chỉ apply free ship với item có line standard, item fast tính giá ship
    - Tool tip hiển thị noti merchant, freeship chỉ apply với line Standard.

Test case/ test design

Test design: [https://docs.ocg.to/books/qa---test-design/page/multiple-shipping/12364](https://docs.ocg.to/books/qa---test-design/page/multiple-shipping/12364)

Test case: [https://test-hub.ocg.to/admin/th/case/?module\_\_pk\_\_exact=1305&amp;include\_submodules=1](https://test-hub.ocg.to/admin/th/case/?module__pk__exact=1305&include_submodules=1)

### Ideas for update later

- **Merchant**
    - **Import to store**   
        
        - UI 
            - Thêm tab Shipping trên màn import to store
            - Hide thông tin shipping trên tab Pricing
            - Option switch view giữa Standard và Fast
            - Khi merchant view Standard/Fast sẽ show shipping tương ứng với từng line ship
            - Merchant có thể thay đổi price, compare price trên cả 2 view
        - Trong trường hợp product có nhiều line ship 
            - Khi merchant chọn Ship to country -&gt; show shipping method thỏa mãn
            - VD ship tới US -&gt; tại field shipping method sẽ show các line ship Standard shipping + Fast shipping
        - Merchant có thể chỉnh sửa giá ship theo specs [Update import list to have markup shipping option for merchant ](https://docs.ocg.to/books/shopbase-specs/page/plb-specs-update-import-list-to-have-markup-shipping-option-for-merchant/10774)
        - Lưu markup đúng theo từng shipping method merchant edited.
    - **Product detail**   
        
        - Màn update shipping fee 
            - Sau khi selected Country để update shipping 
                - Show list shipping method thỏa mãn
                - Nếu merchant chọn update theo line standard/fast -&gt; khi Save -&gt; Save lại shipping cho shipping Standard, line còn lại không update.
        - Màn Edit shipping 
            - Dựa trên country để hiển thị shipping method thỏa mãn
            - Nếu product có nhiều line ship thì hiển thị trên list shipping method
            - Merchant chọn edit theo line standard/fast -&gt; khi Save -&gt; Save edit shipping cho line selected.
        - Màn View shipping 
            - Thêm option chọn shipping method
            - Nếu merchant chọn view theo shipping method standard/fast thì sẽ show đúng giá khách đã markup theo từng shipping
            - Khi merchant edit shipping (trên màn edit shipping) thì View shipping cũng sẽ update
        - Màn Shipping list 
            - Thêm option chọn theo shipping method
            - List country shipping hiển thị đúng theo setting của merchant
        - Màn change selling price 
            - Show shipping fee theo 2 shipping method (nếu có) theo specs [update UI selling price ](https://docs.ocg.to/books/shopbase-specs/page/update-ui-product-list-to-show-selling-price-and-product-cost/10786)
    - **Update shipping trên product catalog/ private request**
        - Trên shipping information, show thêm line Fast shipping (nếu product được config) và delivery time cho từng line ([specs ETA](https://docs.ocg.to/books/shopbase-specs/page/plb-eta-delivery/10816))
        - Các thông tin cần show gồm có 
            - Shipping method là Fast shipping
            - Shipping fee: 
                - First item và Additional item: theo công thức trên specs [Update công thức shipping fee](https://docs.ocg.to/books/shopbase-specs/page/plb-update-cong-thuc-tinh-shipping-fee/12284)
            - Package information 
                - Nếu product có setting package rule-&gt; show trên catalog/private request