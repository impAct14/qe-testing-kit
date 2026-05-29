# Website Builder - Button - Add to wishlist

## **User Story**

As a merchant I want my buyers can add a product they like to wishlist page so they can come back to see their favorite products and buy later

## **Resource**

[Wireframe](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/Web-Builder-Wireframe?type=design&node-id=49169-72096&mode=design&t=Ac6pLi5DcSJJGzhC-4)

[Design](https://www.figma.com/file/M3CNKh6rPiu5g2oAq8wd4K/Block-Add-to-wishlist-%2B-Block-Button-Add-to-wishlist?type=design&node-id=68361-43475&mode=design&t=lVYXAEpJTB9F1536-4)

## **Acceptance Criteria**

* User có thể vào Add => kéo thả thêm block Add to wishlist vào vị trí mong muốn trong trang product detail
* Setting default của block:
  * **Content:**
    * Label: Add to wishlist
    * Show icon: Yes
    * Show text: No
    * Action: Add to wishlist
  * **Effect:**
    * Hover: None
    * Auto: None
* User có thể chỉnh sửa label text của button Add to wishlist
* User có thể setting design cho button Add to wishlist với các common setting như:

  Text color, Align, Width, Height, Background, Border, Opacity
* Khi buyer click vào button add to wishlist, sản phẩm được thêm vào trang wishlist


## Lưu ý: 

* Lý do build block add to wishlist riêng mà không tái sử dụng block [Button](https://kb.ocg.to/doc/website-builder-block-button-l32DV25U6U) vì:
  * **Interaction:** Khi chọn icon fill liên quan đến interaction của block => vì block button chưa có chỗ setting interaction (khi tương tác icon heart từ rỗng thành fill)
  * **State default** => giá trị default giúp người dùng thao tác tiện hơn