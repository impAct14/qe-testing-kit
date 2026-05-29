# Odoo - Done DO OUTs

As a fulfill agent, I want to done DO OUTs so that:

- Logistics partner will receive orders to ship on their system.
- Merchant can fulfill order.
- Buyer can get their tracking number.

## Flow

<div drawio-diagram="17998"><img src="https://docs-files.bgroupltd.com/uploads/images/drawio/2021-11/aUyQpbWzFRdknUZ2-drawing-422-1636003387.png" alt=""/></div>

## Acceptance criteria

- Fulfill agent (FA) có thể done nhiều DO OUT cùng một lúc: 
    - Khi FA add nhiều DO OUT vào cùng 1 batch và done batch thì tiến hành done tất cả các DO OUT trong batch.
    - Nếu trong list DO OUT được done có DO OUT done không thành công, tiến hành done những DO OUT còn lại.
- Nếu FA done DO OUT có status = Ready: 
    - Odoo: chuyển status của DO OUT sang Done.
    - Yun Express: request tạo order bên Yun, get về tracking number. Xem [Odoo - Generate tracking number](https://docs.ocg.to/books/shopbase-specs/page/odoo%3A-generate-tracking-number/8806).
    - ShopBase Dashboard: chuyển status của fulfillment tương ứng sang fulfilled, tạo tracking number cho fulfillment đó.
- FA có thể done DO OUT có status = Waiting nếu DO OUT đó đã reserve một phần: 
    - Partially ready là DO có status = Waiting nhưng có ít nhất 1 line item đã reserved on hand quanity (không yêu cầu phải reserved toàn bộ demand của DO OUT)
    - Trong trường hợp DO OUT đó đã reserved một phần, DO OUT cần thoả mãn thêm một trong các điều kiện sau để có thể done được: 
        - Có source document (order) là order PlusBase
        - Owner của DO là merchant trả sau.
        - Merchant có đủ balance để charge thêm phí ship trong trường hợp phí ship tăng lên vì tính toán lại sau khi tách DO OUT.
    - Với những trường hơp còn lại, FA không thể done được DO OUT. 
        - Nếu FA done trong màn hình DO detail thì hiển thị pop Cannot done DO OUT.
        - Nếu FA done nhiều DO cùng lúc thì skip những DO OUT không thể done được.
- Khi FA done DO OUT có status = Waiting và reserve một phần: 
    - Tách phần item chưa được reserve ra DO khác: DO mới này có cùng delivery address, shipping carrier, shipping code, shipping carrier id, Source document, Assign owener với DO gốc.
    - Với DO OUT gốc, tiến hành done DO OUT: 
        - Yun Express: tạo request get tracking number từ Yun.
        - ShopBase: tách những items đã done ra một fulfillment riêng, chuyển status của fulfillment sang `Fulfilled` sau khi có tracking number.
- Khi done DO OUT đã reserve một phần. tính toán lại shipping fee của DO gốc và DO mới được tách ra (ref: [Calculation shipping fee and basecost](https://docs.ocg.to/books/shopbase-specs/page/calculation-shipping-fee-and-basecost/8759))
- Sau khi tất cả các DO OUT (trừ DO OUT bị cancelled) có chung source document (order) đã được done, tính tổng shipping fee của order đó: 
    - If new shipping fee &gt; old shipping fee, tiến hành charge shipping fee  
        
        - Với merchant trả trước: Invoice status = Paid.
        - Với merchant trả sau hoặc order PlusBase: Invoice status = Open.
    - If new shipping &lt; old shipping fee, tiến hành refund shipping fee. 
        - Với merchant trả trước: Invoice status = Paid.
        - Với merchant trả sau hoặc order PlusBase: Invoice status = Open.
    - Xem nội dung invoices tại [SBFF invoices](https://docs.ocg.to/books/shopbase-specs/page/update-invoice-list-detail-shopbase-fulfillment/7041).
    - <span style="background-color: #f8cac6;">Exclude order PlusBase (có owner/customer = PlusBase)</span>