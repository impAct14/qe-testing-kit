# Themes - Copy a theme from another store

As a seller, I would like to copy a high-quality theme owned by another store to save time and effort for store improvement.

### Wireframe

* [Theme page](https://mockingbot.in/app/emlz4q8715okkgjpc023kbe0mcd59k#screen=s1FA267DF8B1599991144061)
* [Copy a theme](https://mockingbot.in/app/emlz4q8715okkgjpc023kbe0mcd59k#screen=sD0A27B379C1631001059034)
* [Mark theme as private/public](https://mockingbot.in/app/emlz4q8715okkgjpc023kbe0mcd59k#screen=sECF62DB7321612436335967)

### Test case:

<https://test-hub.ocg.to/admin/th/case/?module__pk__exact=1146&include_submodules=1&qa_assignee__pk__exact=29>

### Test design:

<https://docs.ocg.to/books/qa---test-design/page/s72-share-themes-by-passing-permission/12632>

### Acceptance Criteria

* At any time, seller can mark each of their themes owned by his store (store A) as a:
  * Private theme: can be copied to another store (store B) only if store B's owner can access to store A.
  * Public theme: can be copied to any store
* When a theme is created, auto set it to Private.
  * Migrate for all existing themes as Private
* Seller can copy a theme from another store by entering its theme ID
  * If it's a private theme:
    * If the seller can access to the store owning that theme --> create a new theme with all that theme's settings
    * If the seller cannot access to the store --> show error message
  * If it's a public theme --> create a new theme with all that theme's settings