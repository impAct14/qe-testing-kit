# Platform Discount

As a member of Ops team, I want to create a special discount, so that buyers can get this discount but sellers is not charged by this discount.
As a buyer, I want to apply discount code from PrintBase Hive, so that I can get discounts for my orders.

# Context

* Vì nhiều lý do nên thời gian fulfill sản phẩm của PrintBase có thể bị ảnh hưởng. Do đó, team Ops muốn tạo những discount code đặc biệt để gửi cho buyers như một hình thức đền bù. Phần tiền thiệt hại sẽ do PrintBase chịu mà không trừ vào profit của sellers.

# Resources

* Discount: https://mockingbot.in/app/begv9hjlqwjkec3myyprcu2hsw7co9#screen=s435B2097A51610092316355
* Create discount: https://mockingbot.in/app/begv9hjlqwjkec3myyprcu2hsw7co9#screen=sB5DC9567D41610093149280
* Edit discount: https://mockingbot.in/app/begv9hjlqwjkec3myyprcu2hsw7co9#screen=s71D2A3F3281610096155117

# Acceptance criteria

* `Discounts List`: Show all created discount codes in this list
  * Latest discount codes are to be put at the top of the list
  * Show codes with status, start date, end date (if any)
  * Allow user to filter for discount code
  * Allow user to enable/disable/delete a discount code from Discounts list
    * Show confirmation message before taking actions
    * Enable discount code đã `Expired`: Chuyển status = `Active`, Set Start date = date and time hiện tại convert về múi giờ UTC 0, Không set End date
    * Disable discount code đang `Active`: Chuyển status = `Expired`, Set End date = date and time hiện tại theo múi giờ UTC 0
* `Create a discount`: Allow user to create a new discount
  * Discount code: Allow texts, numbers, special characters
  * Discount Type:
    * Percentage Discount: Show Discount Value to allow user to enter percentage, Show Maximum Discount Amount to allow user to enter maximum value can be discounted on an order
    * Free shipping
    * Flat Discount: show Discount Value to allow user to enter amount can be discounted
  * Applies to store: All PrintBase stores, Specific PrintBase stores
  * Usage limits (these 3 conditions can be combined together):
    * Total Redemption: enter the total number of times the discount can be used
    * Quota per store: enter the number of times the discount is used per store, regardless of how many times each customer can use that discount
    * Quota per customer: enter the number of times the discount is used per customer, regardless of how many stores
  * Start date: By default, convert current time and date to UTC 0 and set as Start date of discount code
  * End date: Not set End date by default. If check Set End date, set End date = current Start date by default
  * After click Create, set discount status based on active date
* `Edit a discount`:
  * Pre-fill all info of a discount when editing
  * Allow user to enable/disable/delete a discount code from edit page
    * Show confirmation message before taking actions
* `Apply discount code`: if buyer enter discount code at checkout
  * Check các discount của store trước rồi mới check tới discount của PrintBase
  * Checkout được apply discount code PrintBase nếu thoả mãn tất cả các điều kiện:
    * Discount code có tồn tại trong Hive PrintBase
    * Discount code có status = `Active`
    * Thời gian sử dụng code vẫn nằm trong thời gian discount code active (convert về UTC 0)
    * Thoả mãn tất cả điều kiện khác được setup trong discount code đó
  * Nếu không thoả mãn bất kỳ điều kiện trên: show báo lỗi
  * Nếu discount code PrintBase trùng tên với bất kỳ discount code đang active của store đang thực hiện checkout: ưu tiên sử dụng discount code của store
  * Nếu có nhiều discount PrintBase Hive valid cho checkout đó: ưu tiên discount có giá trị giảm cao nhất