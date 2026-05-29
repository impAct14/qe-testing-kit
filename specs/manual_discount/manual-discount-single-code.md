# Manual Discount- Single Code

As a merchant, I want to view list of all discounts that I created so I can manage them better

# Resources

* [Discount code listing - Wireframe](https://wr8et8.axshare.com/#g=1&p=dc_-_list_view) (Search 'DC' to create a shortlist)
* ERD
  * \

# Acceptance criteria

* `0 discount`: See [List view-empty-v1](https://wr8et8.axshare.com/#g=1&p=dc_-_list_view_-_empty_-_v1)
  * Click Create discount: direct to [Create discount code screen](https://docs.ocg.to/apps/shopbase_backend/discounts/create_discount_code)
* `At least one discount`: See [List view](https://wr8et8.axshare.com/#g=1&p=dc_-_list_view)
  * Click discount name: direct to [Edit discount code screen](https://docs.ocg.to/apps/shopbase_backend/discounts/edit_discount_code)
  * Click Create discount: direct to [Create discount code screen](https://docs.ocg.to/apps/shopbase_backend/discounts/create_discount_code)
* `Export discount`: (Later)
  * 4 options
    * Current page
    * All items
    * Selected discounts
  * Exported file has 8 columns: Name, Value, Value Type, Times Used In Total, Usage Limit Per Code, Status, Start, End
    * Value type
      * fixed_amount: Applies a discount of value as a unit of the store's currency. For example, if value is -30 and the store's currency is USD, then $30 USD is deducted when the discount is applied.
      * percentage: Applies a percentage discount of value. For example, if value is -30, then 30% will be deducted when the discount is applied.
    * Value: The value of the discount. If discount type = Free shipping, then discount value = -100 (value type = percentage). The value must be negative.
* `Select all/some discounts`: After selection
  * Replace "Showing \[number\] discount(s)" by "\[number\] discount(s) selected"
  * Actions:
    * Enable discounts: turn on selected discounts, set discount status = Active (Later)
    * Disable discounts: turn off selected discounts, set discount status = Expired (Later)
    * Delete discounts: delete selected discounts
  * Show [Confirmation popup](https://wr8et8.axshare.com/#g=1&p=dc_-_confirmation_popup)
* `Sort (Ascending/ Descending) by`: Status , Used, Start, End (Later)