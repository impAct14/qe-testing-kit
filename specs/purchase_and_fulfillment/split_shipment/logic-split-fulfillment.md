# Logic split fulfillment

## User story

## Precondition

- Order line item được map với warehouse item trên SBFF.
- Merchant/Ops lựa chọn các line items để fulfill trong luồng ShopBase Fulfillment.

## Flow

<div drawio-diagram="17952"><img src="https://docs-files.bgroupltd.com/uploads/images/drawio/2021-11/UplMyIIq1UELlhlp-drawing-422-1635932021.png" alt=""/></div>

## Acceptance criteria

- Step 1: Nếu order bao gồm nhiều n lineship, tách order thành n fulfillment, mỗi fulfill bao gồm một hoặc nhiều sản phẩm có chung lineship.
- Step 2: Với mỗi fulfillment ở step 1, nếu fulfillment bao gồm m sản phẩm, tiếp tục tách fulfillment này thành những fulfillment nhỏ hơn.
- Step 3: Với mỗi fulfillment ở step 2, tiếp tục chia thành các fulfillment nhỏ hơn theo [package rule](https://docs.ocg.to/books/shopbase-specs/page/configure-sku-can-tach-don/5654).
- Step 4: Với mỗi fulfillment được tạo từ step 3, chia các fulfillment theo max weight [trong shipping method](https://docs.ocg.to/books/beespecs-archive/page/shipping-method-configuration/4349) trên odoo: 
    - Max weight là cân nặng tối đa được config trong shiping method.
    - Trong trường hợp một fulfillment có tổng cân nặng của tất cả item &gt; max weight của shipping method, tiến hành tách fulfillment này thành các fulfillment nhỏ hơn sao cho: 
        - Số lượng fulfillment là nhỏ nhất có thể.
        - Tổng weight của fulfillment nhỏ hơn không được vượt quá max weight.
        - Ưu tiên tách theo product variant.
    - VD: fulfillment A đang có tổng weight là 6 cân đi theo lineship Cosmetics shipping, max weight của line ship này là 5kg. 
        - fulfillment A bao gồm các item: 
            - 2 x variant X, mỗi item X nặng 2kg.
            - 4 x variant Y, mỗi item Y nặng 0.5 kg
        - Tiến hành tách fulfillment A ra 2 fulfillment nhỏ hơn: 
            - Fulfillment A1 gồm 2 variant X.
            - Fulfillment A2 gồm 4 variant Y.