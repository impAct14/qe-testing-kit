# apps:shopbase_backend:products:create_a_bulk_update

# Create a bulk update

**Wireframe**

- Create an update 
    - [Create an update](https://mockingbot.in/app/emlz4q8715okkgjpc023kbe0mcd59k#screen=s9F8BA9DBFF1602675543310)
    - [Action detail](https://mockingbot.in/app/emlz4q8715okkgjpc023kbe0mcd59k#screen=s3477842F091602743471359)
- [Preview](https://9bdcip.axshare.com/#id=cm2etj&p=preview&g=1)

**Acceptance criteria**

- Condition: [https://docs.google.com/spreadsheets/d/1pr0UXL9pHajbXJjWL2uGGX5xaDUA9dkqS-loueRqCqs/edit#gid=0](https://docs.google.com/spreadsheets/d/1pr0UXL9pHajbXJjWL2uGGX5xaDUA9dkqS-loueRqCqs/edit#gid=0)
- Filter:
- Product level (View Condition file)
- Variant level:

1. Variant price/ Variant compared-at-price/ Variant weight -&gt; Similar to product level's condition
2. Note: Only query variants of the products matches the product level condition

- Condition relationship can be AND or OR
- Actions:

<table border="1" class="inline table table-striped table-condensed" id="bkmrk-%E2%80%93-product-%C2%A0-change-p" style="height: 2380px; border-style: dotted;"><tbody><tr class="row0" style="height: 40px;"><td class="col0 leftalign" style="height: 40px; width: 199px;">**– Product**</td><td class="col1 leftalign" style="height: 40px; width: 611px;">  
</td></tr><tr class="row1" style="height: 57px;"><td class="col0 leftalign" style="height: 57px; width: 199px;">Change product description to</td><td class="col1 leftalign" style="height: 57px; width: 611px;">Change product desc to new value (including empty)</td></tr><tr class="row2" style="height: 57px;"><td class="col0 leftalign" style="height: 57px; width: 199px;">Add text to product description</td><td class="col1 leftalign" style="height: 57px; width: 611px;">Add some text at the beginning or at the end of description</td></tr><tr class="row3" style="height: 41px;"><td class="col0 leftalign" style="height: 41px; width: 199px;">Add text to product title</td><td class="col1 leftalign" style="height: 41px; width: 611px;">  
</td></tr><tr class="row4" style="height: 137px;"><td class="col0 leftalign" style="height: 137px; width: 199px;">Remove text from product title</td><td class="col1 leftalign" style="height: 137px; width: 611px;">- Remove some text `at the beginning`: just remove the text if it appearing at the beginning of product title  
- The same as removing text `at the end`  
- Remove text `anywhere`: remove text if it appears on the product title  
- Note that remove text with the “space” behind it to make sure no redundant letter after removing  
- Limit character can add more = 255 - number character of existing title</td></tr><tr class="row6" style="height: 89px;"><td class="col0 leftalign" style="height: 89px; width: 199px;">Replace text from product title</td><td class="col1" style="height: 89px; width: 611px;">- Find and replace the text(s) from product title  
- Case insensitive  
- Limit character can replace = 255 - number of existing title's character - number of available character</td></tr><tr class="row8" style="height: 41px;"><td class="col0 leftalign" style="height: 41px; width: 199px;">Change product vendor to</td><td class="col1 leftalign" style="height: 41px; width: 611px;">Change product vendor to new value (including empty)</td></tr><tr class="row9" style="height: 41px;"><td class="col0 leftalign" style="height: 41px; width: 199px;">Add tags</td><td class="col1 leftalign" style="height: 41px; width: 611px;">Add new tags to products</td></tr><tr class="row10" style="height: 89px;"><td class="col0 leftalign" style="height: 89px; width: 199px;">Remove tags</td><td class="col1 leftalign" style="height: 89px; width: 611px;">- Remove tags that `are equal to`: remove the exactly matching tags from products  
- Remove tags that `contain` or `do not contain`: find the tags matching the input condition and remove those tag from products  
- If the filtered products don't have the matching tags, no action needed on them</td></tr><tr class="row11" style="height: 41px;"><td class="col0 leftalign" style="height: 41px; width: 199px;">Add custom options</td><td class="col1 leftalign" style="height: 41px; width: 611px;">\- Create the new option for product

\- Not require the target layer if the product has Preview and Print file

\- Block not to take action with products created from Phub

</td></tr><tr class="row13" style="height: 79px;"><td class="col0 leftalign" style="height: 82px; width: 199px;">Replace custom options</td><td class="col1 leftalign" style="height: 82px; width: 611px;">\- Replace existing custom options by new custom options.  
\- Check with the latest version of custom option: [Add custom options](http://beespecs.beeketing.com/apps:shopbase_backend:products:add_custom_options "apps:shopbase_backend:products:add_custom_options")  
\- Skip replace with Custom options having `Conditional logic`

\- Not require the target layer if the product has Preview and Print file. But, if the new option has the same type about layer (image/text), automatically assign the layer of original option for the new one. See more about [Preview and Print file](https://docs.ocg.to/books/shopbase-specs/page/set-up-personalization-for-product/6961)

\- Block not to take action with products created from Phub

</td></tr><tr><td style="width: 199px;">Delete custom options</td><td style="width: 611px;">\- Set the condition of CO:

\+ For Sbase, allow users to select which option they want to delete by filtering with CO name or CO label. For PrintBase, only filter with CO label

\+ Need to trim the value that user fill here, and the name of COs to make sure the value or the option name with/without "space" will match to each other

\- Delete CO:

\+ The COs matching the filter will be deleted, except for the last option of POD campaign. It will be ignored and won't calculated as the successful update

\+ If the deleted option is set as conditional logic (the parent CO), the logic is no longer applied so that its result COs will be shown/hiden as their configuration

\+ If the deleted option is the result of a conditional logic, its condition (in its parent CO) will be also deleted. Make sure that, on the storefront, the parent CO won't show that value

\+ For POD campagn:

\+ Only apply for the campaign created from New editor. The campaign from Old editor won't delete, so we will ignore these campains when bulk update

\+ If the CO uses the clipart group:

\+ Check the condition of Option label for the picture choice - the dropdown name. Don't check the CO of the clipart folder

\+ When deleting, note that delete both the dropdown and all picture choices CO of clipart folder

\- After deleting, make sure that:

\+ if the deleted option has been placed in order, still keep the value of CO and fulfill normally

\+ duplicate, bulk duplicate and clone product/campaign without the deleted CO

</td></tr><tr class="row14" style="height: 89px;"><td class="col0 leftalign" style="height: 89px; width: 199px;">Change variant's option value</td><td class="col1 leftalign" style="height: 89px; width: 611px;">Change variant's option from value `x` to value `y` (For example: option `Size` with value =`Small` wanna change to value =`S`  
- Check case in-sensitive  
- Check duplicate product variant → if yes, bypass that value</td></tr><tr style="height: 69px;"><td style="width: 199px; height: 69px;">Delete variant's option value</td><td style="width: 611px; height: 69px;">\- Delete option value and variant containing that option value   
\- Check case in-sensitive

</td></tr><tr class="row15" style="height: 57px;"><td class="col0 leftalign" style="height: 57px; width: 199px;">Show on a channel</td><td class="col1 leftalign" style="height: 57px; width: 611px;">Show on a channel ( `Online Store` or `Search Engine Bot Crawlers, Sitemap files` or `All channels`)</td></tr><tr class="row16" style="height: 57px;"><td class="col0 leftalign" style="height: 57px; width: 199px;">Hide on a channel</td><td class="col1 leftalign" style="height: 57px; width: 611px;">Hide on a channel ( `Online Store` or `Search Engine Bot Crawlers, Sitemap files` or `All channels`)</td></tr><tr class="row17" style="height: 41px;"><td class="col0 leftalign" style="height: 41px; width: 199px;">Add to collection</td><td class="col1 leftalign" style="height: 41px; width: 611px;">Add products to an existing `manual collection`</td></tr><tr class="row18" style="height: 41px;"><td class="col0 leftalign" style="height: 41px; width: 199px;">Remove from collection</td><td class="col1 leftalign" style="height: 41px; width: 611px;">Remove products from an existing `manual collection`</td></tr><tr class="row19" style="height: 57px;"><td class="col0 leftalign" style="height: 57px; width: 199px;">Change inventory quantity to</td><td class="col1 leftalign" style="height: 57px; width: 611px;">- Set inventory quantity to new quantity</td></tr><tr class="row20" style="height: 73px;"><td class="col0 leftalign" style="height: 73px; width: 199px;"><span class="mark">Update</span> shipping weight</td><td class="col1 leftalign" style="height: 73px; width: 611px;">- If users choose to <span class="mark">update</span> products, set the weight value for all variant of product  
- If users choose to <span class="mark">update</span> for some variants, set the weight value for the matching variants</td></tr><tr class="row21" style="height: 73px;"><td class="col0 leftalign" style="height: 73px; width: 199px;"><span class="mark">Update</span> product weight</td><td class="col1 leftalign" style="height: 73px; width: 611px;">- If users choose to <span class="mark">update</span> products, set the weight value for all variant of product  
- If users choose to <span class="mark">update</span> for some variants, set the weight value for the matching variants</td></tr><tr class="row22" style="height: 89px;"><td class="col0 leftalign" style="height: 89px; width: 199px;"><span class="mark">Update</span> product weight by percentage</td><td class="col1 leftalign" style="height: 89px; width: 611px;">- If users choose to <span class="mark">update</span> products, <span class="mark">update</span> the weight value for all variant of product by x percentage  
- If users choose to <span class="mark">update</span> for some variants, set the weight value for the matching variants</td></tr><tr class="row23" style="height: 41px;"><td class="col0 leftalign" style="height: 41px; width: 199px;">Add text to SKU</td><td class="col1 leftalign" style="height: 41px; width: 611px;">Add some text at the beginning or at the end of SKU</td></tr><tr class="row24" style="height: 57px;"><td class="col0 leftalign" style="height: 57px; width: 199px;"><span style="text-decoration: line-through;">Add variant option value to the end of SKU</span></td><td class="col1 leftalign" style="height: 57px; width: 611px;"><span style="text-decoration: line-through;">Add variant's option value at the beginning or at the end of SKU</span></td></tr><tr class="row25" style="height: 57px;"><td class="col0 leftalign" style="height: 57px; width: 199px;">Find and replace text in SKU</td><td class="col1 leftalign" style="height: 57px; width: 611px;">- find and replace existing text with new text at the same position</td></tr><tr class="row26" style="height: 41px;"><td class="col0 leftalign" style="height: 41px; width: 199px;">Assign staff</td><td class="col1 leftalign" style="height: 41px; width: 611px;">- Add role and staff name to product</td></tr><tr class="row27" style="height: 41px;"><th class="col0 leftalign" style="height: 41px; width: 199px;">– Price</th><th class="col1 leftalign" style="height: 41px; width: 611px;">  
</th></tr><tr class="row28" style="height: 41px;"><td class="col0 leftalign" style="height: 41px; width: 199px;">Change price to</td><td class="col1 leftalign" style="height: 41px; width: 611px;">Change price to new value (required field)</td></tr><tr class="row29" style="height: 41px;"><td class="col0 leftalign" style="height: 41px; width: 199px;">Increase price by amount</td><td class="col1 leftalign" style="height: 41px; width: 611px;">For eg: price = $4 –&gt; add $3 –&gt; = $7</td></tr><tr class="row30" style="height: 41px;"><td class="col0 leftalign" style="height: 41px; width: 199px;">Decrease price by amount</td><td class="col1 leftalign" style="height: 41px; width: 611px;">For eg: price = $4 –&gt; decrease $3 –&gt; = $1</td></tr><tr class="row31" style="height: 57px;"><td class="col0 leftalign" style="height: 57px; width: 199px;">Increase price by percentage</td><td class="col1 leftalign" style="height: 57px; width: 611px;">For eg: price = $4 –&gt; increase 10% –&gt; = $4+4×10%= $4.4</td></tr><tr class="row32" style="height: 57px;"><td class="col0 leftalign" style="height: 57px; width: 199px;">Decrease price by percentage</td><td class="col1 leftalign" style="height: 57px; width: 611px;">For eg: price = $4 –&gt; decrease 10% –&gt; = $4-4×10%= $3.6</td></tr><tr class="row33" style="height: 73px;"><td class="col0 leftalign" style="height: 73px; width: 199px;">Round/ Beautify price</td><td class="col1 leftalign" style="height: 73px; width: 611px;">For eg: lower, .49 → round the price $23.89 to $23.49, $23.39 → $22.49  
nearest, .49 → round the price $23.89 to $23.49, $23.39 → $23.49  
upper, .49 → round the price $23.89 to $24.49, $23.39 → $23.49</td></tr><tr class="row35" style="height: 41px;"><td class="col0 leftalign" style="height: 41px; width: 199px;">**– Compare-at-Price**</td><td class="col1 leftalign" style="height: 41px; width: 611px;">  
</td></tr><tr class="row36" style="height: 57px;"><td class="col0 leftalign" style="height: 57px; width: 199px;">Change compare-at-price to</td><td class="col1 leftalign" rowspan="6" style="height: 342px; width: 611px;">Similar to Price but apply to compare-at-price</td></tr><tr class="row37" style="height: 57px;"><td class="col0 leftalign" style="height: 57px; width: 199px;">Increase compare-at-price by</td></tr><tr class="row38" style="height: 57px;"><td class="col0 leftalign" style="height: 57px; width: 199px;">Decrease compare-at-price by</td></tr><tr class="row39" style="height: 57px;"><td class="col0 leftalign" style="height: 57px; width: 199px;">Increase compare-at-price by percentage</td></tr><tr class="row40" style="height: 57px;"><td class="col0 leftalign" style="height: 57px; width: 199px;">Decrease compare-at-price by percentage</td></tr><tr class="row41" style="height: 57px;"><td class="col0 leftalign" style="height: 57px; width: 199px;">Round/ Beautify compare-at-price</td></tr><tr class="row42" style="height: 89px;"><td class="col0 leftalign" style="height: 89px; width: 199px;"><span class="mark">Update</span> compare-at-price based on price</td><td class="col1 leftalign" style="height: 89px; width: 611px;">- Change compare-at-price to `A%` of the price  
- New compare-at-price = the price x `A%`  
- For eg: If you'd like to set compared-at-price 50% higher than the price for matching products and variants, type “150” into the input box</td></tr></tbody></table>

<table class="inline table table-striped table-condensed" id="bkmrk-%E2%80%93-product-%C2%A0-change-p-0"><tbody><tr class="row0"><td class="col0 leftalign">**– Product**</td><td class="col1 leftalign">  
</td></tr><tr class="row1"><td class="col0 leftalign">Change product description to</td><td class="col1 leftalign">Change product desc to new value (including empty)</td></tr><tr class="row2"><td class="col0 leftalign">Add text to product description</td><td class="col1 leftalign">Add some text at the beginning or at the end of description</td></tr><tr class="row3"><td class="col0 leftalign">Add text to product title</td><td class="col1 leftalign">  
</td></tr><tr class="row4"><td class="col0 leftalign">Remove text from product title</td><td class="col1 leftalign">- Remove some text `at the beginning`: just remove the text if it appearing at the beginning of product title  
- The same as removing text `at the end`  
- Remove text `anywhere`: remove text if it appears on the product title  
- Note that remove text with the “space” behind it to make sure no redundant letter after removing  
- Limit character can add more = 255 - number character of existing title</td></tr><tr class="row5"><td class="col0">  
</td><td class="col1">  
</td></tr><tr class="row6"><td class="col0 leftalign">Replace text from product title</td><td class="col1">- Find and replace the text(s) from product title  
- Case insensitive  
- Limit character can replace = 255 - number of existing title's character - number of available character</td></tr><tr class="row7"><td class="col0">  
</td><td class="col1">  
</td></tr><tr class="row8"><td class="col0 leftalign">Change product vendor to</td><td class="col1 leftalign">Change product vendor to new value (including empty)</td></tr><tr class="row9"><td class="col0 leftalign">Add tags</td><td class="col1 leftalign">Add new tags to products</td></tr><tr class="row10"><td class="col0 leftalign">Remove tags</td><td class="col1 leftalign">- Remove tags that `are equal to`: remove the exactly matching tags from products  
- Remove tags that `contain` or `do not contain`: find the tags matching the input condition and remove those tag from products  
- If the filtered products don't have the matching tags, no action needed on them</td></tr><tr class="row11"><td class="col0 leftalign">Add custom options</td><td class="col1 leftalign">  
</td></tr><tr class="row12"><td class="col0 leftalign">  
</td><td class="col1 leftalign">  
</td></tr><tr class="row13"><td class="col0 leftalign">Replace custom options</td><td class="col1 leftalign">- Replace existing custom options by new custom options.  
- Check with the latest version of custom option: [Add custom options](http://beespecs.beeketing.com/apps:shopbase_backend:products:add_custom_options "apps:shopbase_backend:products:add_custom_options")  
- Skip replace with Custom options having `Conditional logic`</td></tr><tr class="row14"><td class="col0 leftalign">Change variant's option value</td><td class="col1 leftalign">Change variant's option from value `x` to value `y` (For example: option `Size` with value =`Small` wanna change to value =`S`  
- Check case in-sensitive  
- Check duplicate product variant → if yes, bypass that value</td></tr><tr class="row15"><td class="col0 leftalign">Show on a channel</td><td class="col1 leftalign">Show on a channel ( `Online Store` or `Search Engine Bot Crawlers, Sitemap files` or `All channels`)</td></tr><tr class="row16"><td class="col0 leftalign">Hide on a channel</td><td class="col1 leftalign">Hide on a channel ( `Online Store` or `Search Engine Bot Crawlers, Sitemap files` or `All channels`)</td></tr><tr class="row17"><td class="col0 leftalign">Add to collection</td><td class="col1 leftalign">Add products to an existing `manual collection`</td></tr><tr class="row18"><td class="col0 leftalign">Remove from collection</td><td class="col1 leftalign">Remove products from an existing `manual collection`</td></tr><tr class="row19"><td class="col0 leftalign">Change inventory quantity to</td><td class="col1 leftalign">- Set inventory quantity to new quantity</td></tr><tr class="row20"><td class="col0 leftalign">Update shipping weight</td><td class="col1 leftalign">- If users choose to update products, set the weight value for all variant of product  
- If users choose to update for some variants, set the weight value for the matching variants</td></tr><tr class="row21"><td class="col0 leftalign">Update product weight</td><td class="col1 leftalign">- If users choose to update products, set the weight value for all variant of product  
- If users choose to update for some variants, set the weight value for the matching variants</td></tr><tr class="row22"><td class="col0 leftalign">Update product weight by percentage</td><td class="col1 leftalign">- If users choose to update products, update the weight value for all variant of product by x percentage  
- If users choose to update for some variants, set the weight value for the matching variants</td></tr><tr class="row23"><td class="col0 leftalign">Add text to SKU</td><td class="col1 leftalign">Add some text at the beginning or at the end of SKU</td></tr><tr class="row24"><td class="col0 leftalign">Add variant option value to the end of SKU</td><td class="col1 leftalign">Add variant's option value at the beginning or at the end of SKU</td></tr><tr class="row25"><td class="col0 leftalign">Find and replace text in SKU</td><td class="col1 leftalign">- find and replace existing text with new text at the same position</td></tr><tr class="row26"><td class="col0 leftalign">Assign staff</td><td class="col1 leftalign">- Add role and staff name to product</td></tr><tr class="row27"><th class="col0 leftalign">– Price</th><th class="col1 leftalign">  
</th></tr><tr class="row28"><td class="col0 leftalign">Change price to</td><td class="col1 leftalign">Change price to new value (required field)</td></tr><tr class="row29"><td class="col0 leftalign">Increase price by amount</td><td class="col1 leftalign">For eg: price = $4 –&gt; add $3 –&gt; = $7</td></tr><tr class="row30"><td class="col0 leftalign">Decrease price by amount</td><td class="col1 leftalign">For eg: price = $4 –&gt; decrease $3 –&gt; = $1</td></tr><tr class="row31"><td class="col0 leftalign">Increase price by percentage</td><td class="col1 leftalign">For eg: price = $4 –&gt; increase 10% –&gt; = $4+4×10%= $4.4</td></tr><tr class="row32"><td class="col0 leftalign">Decrease price by percentage</td><td class="col1 leftalign">For eg: price = $4 –&gt; decrease 10% –&gt; = $4-4×10%= $3.6</td></tr><tr class="row33"><td class="col0 leftalign">Round/ Beautify price</td><td class="col1 leftalign">For eg: lower, .49 → round the price $23.89 to $23.49, $23.39 → $22.49  
nearest, .49 → round the price $23.89 to $23.49, $23.39 → $23.49  
upper, .49 → round the price $23.89 to $24.49, $23.39 → $23.49</td></tr><tr class="row34"><td class="col0 leftalign">  
</td><td class="col1 leftalign">  
</td></tr><tr class="row35"><td class="col0 leftalign">**– Compare-at-Price**</td><td class="col1 leftalign">  
</td></tr><tr class="row36"><td class="col0 leftalign">Change compare-at-price to</td><td class="col1 leftalign" rowspan="6">Similar to Price but apply to compare-at-price</td></tr><tr class="row37"><td class="col0 leftalign">Increase compare-at-price by</td></tr><tr class="row38"><td class="col0 leftalign">Decrease compare-at-price by</td></tr><tr class="row39"><td class="col0 leftalign">Increase compare-at-price by percentage</td></tr><tr class="row40"><td class="col0 leftalign">Decrease compare-at-price by percentage</td></tr><tr class="row41"><td class="col0 leftalign">Round/ Beautify compare-at-price</td></tr><tr class="row42"><td class="col0 leftalign">Update compare-at-price based on price</td><td class="col1 leftalign">- Change compare-at-price to `A%` of the price  
- New compare-at-price = the price x `A%`  
- For eg: If you'd like to set compared-at-price 50% higher than the price for matching products and variants, type “150” into the input box</td></tr></tbody></table>

- Merchants can preview before execute
- If merchant leave the page before Save, so warning popup [Warning - Unsaved changes](https://docs.ocg.to/apps/shopbase_backend/common_components/warning_unsaved_changes)
- Phrase when previewing: `{{action name}} + {{value}}` and limit by 2 lines each action

1. **TestDesign : [https://docs.ocg.to/books/qa---test-design/page/bulk-update-wj6/11346](https://docs.ocg.to/books/qa---test-design/page/bulk-update-wj6/11346)**
2. **Test Case: [https://test-hub.ocg.to/admin/th/case/?module\_\_pk\_\_exact=1242&amp;include\_submodules=1](https://test-hub.ocg.to/admin/th/case/?module__pk__exact=1242&include_submodules=1)**