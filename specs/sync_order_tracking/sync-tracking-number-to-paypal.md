# Sync tracking number to PayPal Pro

As a merchant, I want that system will automatically update tracking numbers to the Paypal Pro transaction whenever I submit on the Sbase dashboard

## Resource

- Wireframe: https://mockingbot.in/app/emlz4q8715okkgjpc023kbe0mcd59k#screen=s035E2301EE1600231603976

## Acceptance Criteria

- Setting turn on/off sync tracking number to dashboard in block PayPal Pro of Payment Provider setting page 
    - Default value is ON
    - Button `Re-synchronize` allow merchant to manual trigger re-sync tracking number to their PayPal Pro dashboard 
        - 24 hours per trigger time
- All orders that are paid via Paypal Pro will be updated tracking number to the respective PayPal Pro transaction: 
    - If orders are fulfilled with tracking number on App or Platform, tracking number will be synced to Paypal Pro 
        - The orders that were already fulfilled before setting Paypal Pro tracking will also sync tracking number to Paypal Pro
    - If order has many tracking numbers, sync all them to Paypal Pro
    - If user edit tracking info which is synced to Paypal Pro before, update to Paypal Pro one more time

## Reference