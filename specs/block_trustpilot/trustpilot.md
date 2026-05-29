# Trustpilot

As merchant, i would like display credit reviews source such as Trustpilot in the homepage to improve trustworthy and credibility of merchants

## Resources

* [Wireframe](https://www.figma.com/file/PtzakmSYnhFOeL0mMGwPh4/Web-Builder-Wireframe?type=design&node-id=45345-67742&mode=design&t=RCoLCgrQNtE77TYd-0)
* [Design](https://www.figma.com/file/9J11n3j1lG01kkCASUhmjc/%5B-WB-%5D-Blocks?type=design&node-id=64379-295176&mode=design&t=3ostMYRfxy7xTZrW-11)

## Acceptance Criteria

Seller có thể set up được block Trustpilot trên WB trên tất cả các pages của seller sites

* Có Block Trustpilot và icon để Seller có thể nhận diện và kéo thả vào preview sites 
* Seller có setup bằng cách nhập domain của sites để lấy thông tin review của Trustpliot
  * Trong trường hợp Seller chưa nhập Domain: 
    * UI Web Builder hiển thị Place Holder
    * Ẩn Type
    * Store Front không hiển thị
  * Seller nhập domain lỗi:
    * Domain chưa có account tại Trustpilot => message No Trustpilot account was found
    * Domain sai định dạng "xxx.com" => báo messge invalid domain
  * Seller type domain vào ô Domain sau đó nhấn Enter để tìm kiếm
    * Trong thời gian Validate, hiển thị loading để Seller hiểu được là đang validate thông tin.
    * Validate đúng hiện widget mặc định theo plan của Seller tại Trustpilot 
      * Domain chưa có review => Hiển thị widget Be the first to review us on Trustpilot
      * Free Plan: FreeReview Collector;
      * Standard and Convert Add-on User cho Drop-downlist: Micro Combo
    * Cho phép Seller tùy chọn theo Plan tại Trustplilot
      * Dropdown list chọn loại Widget: 
        * Free Plan: cho Dropdownlist Option bao gồm : Review Collector/Micro Review count
        * Standard and Convert Add-on User cho Drop-downlist Option bao gồm : Micro Collector/Micro Review count/MicroButton/Micro Trust Score/Micro Star/Micro Combo
        * Trường hợp Seller rớt Plan (eg. Standard => Free): hiển thị mặc định theo thông tin của Trustplilot 
    * Validate sai/Không tìm thấy domain trả message lỗi tại ô content, không cho phép Select Type.

Style: 

* Hiển thị toàn bộ thông tin của iframe của Trustpilot
* User có thể chỉnh sửa những settings common của 1 basic block
* User có thể lựa chọn UI type 

## Note (optional)

[Plact](https://docs.ocg.to/books/shopbase-product-placts/page/2023-09--intergrate-trustpilot-into-sellers-homepage-to-help-increase-their-trust/15169)

## Ideas for next updates

* Trong tương lai khi số lượng seller sử dụng nhiều và có nhu cầu sử dụng các widget khác có thể bổ sung thêm các widget khác để Seller lựa chọn.
* Hiện tại yêu cầu Seller tự nhập, có thể consider autofill external domain của seller để cải thiện UX. 

## Technical Note


\