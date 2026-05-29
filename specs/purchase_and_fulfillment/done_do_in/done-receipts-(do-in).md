# Done receipts (DO IN)

## User story

As a purchase agent, I want done DO INs to update on hand quantity so that on hand quantity can be reserve for DO OUTs.

## Pre-condition

- Merchant fulfill order trên SBFF hoặc Purchase agents fulfill order trên shop template. (Ref [Fulfill orders with ShopBase Fulfillment)](https://docs.ocg.to/books/shopbase-specs/page/fulfill-orders-with-shopbase-fulfillment/5545)

## Flow

<div drawio-diagram="17945"><img src="https://docs-files.bgroupltd.com/uploads/images/drawio/2021-11/aXR6YdGA1rUIb1tS-drawing-422-1635926022.png" alt=""/></div>

## ERD

<div drawio-diagram="17819"><img src="https://docs-files.bgroupltd.com/uploads/images/drawio/2021-10/i5Z74mFfMayXfyC9-drawing-422-1635594525.png" alt=""/></div>

## Acceptance criteria

- Purchase agent (PA) có thể done partially DO IN: 
    - PA có thể done một hoặc nhiều product variant trong DO IN.
    - Purchase agent có thể done quantity &lt; demand của một sản phẩm.
- Nếu PA done partally: 
    - Odoo: 
        - Tách phần product variant được done ra một DO IN khác.
        - DO IN ban đầu chỉ có những product variant và demand quantity chưa được done.
        - Status của DO mới là Done.
        - Cộng phần đã done vào On hand quantity của product variant và owner tương ứng.
    - ShopBase Dashboard: Chuyển phần product variant và quantity được done sang In Warehouse.
- Nếu PA done DO IN toàn bộ: 
    - Odoo: Chuyển DO IN status sang done.
    - ShopBase dashboard: Chuyển status của PO sang In Warehouse.
- FA có thể reserve on hand quantity cho nhiều DO OUT bằng action `Check availability`. Khi merchant chọn nhiều DO và check availability: 
    - Reserve On hand quantity của từng product variant vào các DO OUT của owner tương ứng.
    - Chỉ tiến hành reserve chi những DO OUT có status = Waiting.
    - Ưu tiên reserve theo thời điểm tạo DO OUT từ cũ đến mới.
- Trong trường FA không reserve manually, tự động reserve tồn vào 4:00 PM hàng ngày.
- Sau khi reserve on hand quantity cho DO OUT: 
    - Nếu toàn bộ product variant trong DO OUT có reserved = demand, chuyển DO OUT status sang Ready.
    - Ngược lại thì không chuyển trạng thái của DO OUT.
    - Trừ on hand quantity của product variant.
- Fulfill agents có thể unreserve DO OUT:  
    
    - Odoo: 
        - FA có thể unreserve cho nhiều DO OUT cùng một lúc.
        - Khi fulfill agents unreserve DO OUT, chuyển số lượng reserved trong DO OUT về 0.
        - Cộng phần unreserve trở lại vào on hand quantity của sản phẩm và owner.
    - ShopBase Dashboard 
        - Chuyển status của các fulfillment đã Processing về Awaiting stock.