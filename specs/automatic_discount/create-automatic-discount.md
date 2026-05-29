# Create automatic discount

### User Story

As a merchant, I want to create automatic discount to drive conversions and increase sales

### Wireframes

* [Create Automatic Discount - Wireframe](https://mockingbot.in/app/emlz4q8715okkgjpc023kbe0mcd59k#screen=s3AB18D00D41599991438862) (Search 'Automatic' to create a shortlist)

### Acceptance criteria

* Similar to: [Create discount code](https://docs.ocg.to/books/beespecs-archive/page/apps%3Ashopbase_backend%3Adiscounts%3Acreate_discount_code/2940)
* Discount type:
  * Percentage
  * Fixed amount
  * Buy X get Y
  * Free shipping
* Only one automatic discount can be active at a time
* Whenever user saves a new auto discount or changes Active dates, check all records:
  * If the setup date *doesn't overlap* the time of other automatic discounts, allow to save the record
  * If the setup date *overlap* the time of other automatic discounts
    * Show the [popup](https://www.screencast.com/t/StVklzRcwDj)
      * If choose `Yes`:
        * Save the record
        * Set the end time of the overlap discount right now or at the start time of this discount
      * If choose `No` or click cancel: not save the record
* 10 is the maximum automatic discounts can active at the same time and have the setup date *overlap* the time of other automatic discounts
  * if merchant create exceed this number, show the [popup](https://mockingbot.in/app/ygjzyocx99lkszxko1elviwimtpau#screen=sC656AE971F1643264450168):
    * If choose `Yes`:
      * Save the record
      * Set the end time of the earliest date created discount right now or at the start time of this discount
    * If choose `No` or click cancel: not save the record
* Warn user of unsaved changes before leaving page by [Leave page popup](https://wr8et8.axshare.com/#g=1&p=dc_-_leave_page_popup)
* Show successful/fail message popup box after submit: [wireframe](https://wr8et8.axshare.com/#g=1&p=adc_-_successful_fail_message)
* After create successfully direct to [Edit Automatic discount screen](https://docs.ocg.to/apps/shopbase_backend/discounts/edit_automatic_discount)
* New automatic discount has status = Active (if today.datetime >= start.datetime) or Scheduled (if today.datetime < start.datetime)

//\[Note for checkout: How to pick a product to apply discount if order has more than 1 eligible item? **Product has minimum price**\]//


\

\