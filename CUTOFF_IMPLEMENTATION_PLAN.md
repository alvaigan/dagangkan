# CUTOFF SYSTEM - IMPLEMENTATION PLAN

## Overview
Implementasi sistem cutoff baru dengan perhitungan per produk, profit sharing, dan fee distribution.

## Database Schema (✅ COMPLETED)

### Tables Created:
1. **fee_recipients** - Penerima fee (nama, deskripsi, is_active)
2. **product_fee_allocations** - Alokasi fee per produk ke recipient (product_id, fee_recipient_id, percentage)
3. **profit_sharing_configs** - Konfigurasi pembagian profit (name, fee_percentage, company_percentage)
4. **cutoff_calculations** - Hasil perhitungan cutoff per produk
5. **cutoff_fee_distributions** - Detail distribusi fee per recipient

## Business Logic

### Cutoff Calculation Formula:
```
1. quantity_sold = total_income_amount / selling_price
2. total_profit = quantity_sold × profit_per_unit
3. fee_amount = total_profit × (fee_percentage / 100)
4. company_amount = total_profit × (company_percentage / 100)
5. capital_amount = total_income_amount - total_profit

Fee Distribution per Recipient:
- recipient_fee = fee_amount × (allocation_percentage / 100)
```

## Implementation Steps

### Phase 1: Backend Foundation (IN PROGRESS)
- [x] Migrations
- [ ] Models with relationships
- [ ] Controllers (FeeRecipientController, ProfitSharingConfigController, CutoffController)
- [ ] Routes
- [ ] Seeder for default profit sharing config

### Phase 2: Settings Management
- [ ] Fee Recipients CRUD (Settings)
- [ ] Profit Sharing Config CRUD (Settings)
- [ ] Product Fee Allocation UI (in Product Edit page)

### Phase 3: Cutoff Execution
- [ ] Cutoff execution page (select date range, execute button)
- [ ] Cutoff calculation service
- [ ] Store results in cutoff_calculations and cutoff_fee_distributions
- [ ] Generate capital balance entries

### Phase 4: Dashboard Redesign
- [ ] Show data from latest cutoff
- [ ] Sales, expenses, profit per product
- [ ] Current balance (from capital_balances)
- [ ] Daily income statistics chart

### Phase 5: Testing
- [ ] Test cutoff calculation accuracy
- [ ] Test fee distribution to multiple recipients
- [ ] Test dashboard data accuracy

## Next Steps
1. Complete all model definitions
2. Create controllers
3. Add routes
4. Build frontend components
