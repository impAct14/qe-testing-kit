# Configure SKU cần tách đơn

## User story

As an Operator, I want to config which SKUs needed to be split into multiple fulfillment packages so that I don't have split orders into multiple fulfillment package manually.

## Wireframes

[https://mockingbot.in/app/emlz4q8715okkgjpc023kbe0mcd59k#screen=sD990C937591615192079564](https://mockingbot.in/app/emlz4q8715okkgjpc023kbe0mcd59k#screen=sD990C937591615192079564)

[https://mockingbot.in/app/emlz4q8715okkgjpc023kbe0mcd59k#screen=s7E72AA21891615197889325](https://mockingbot.in/app/emlz4q8715okkgjpc023kbe0mcd59k#screen=s7E72AA21891615197889325)

## Context

Operator vào phần inventory --&gt; click tab configuration --&gt; click vào Order Splitting

## Acceptance criteria

- Page Order Splitting hiển thị các rule tách đơn: 
    - Mỗi rule tách đơn sẽ chứa các SKU có chung split quantity.
    - Max quantity per fulfillment: là số lượng item tối đa trong 1 fulfillment package của những SKU trong nhóm.
    - Active: nếu uncheck thì sẽ không tự động tách đơn thành các fulfillment package theo rule này
- Operator (Ops) có thể tự rule tách đơn: 
    - Tạo name của rule, max character: 256.
    - Set Max quantity per fulfillment: chỉ accept số nguyên dương.
    - Lựa chọn set rule này active hoặc không active, default là active.
    - Ops có thêm thêm, xoá, sửa các SKU (aka Internal References) sẽ contains, begin with or match với các ký tự.