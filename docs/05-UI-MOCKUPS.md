# UI Mockups & Screen Designs

## 📱 Screen Layout Documentation

This document provides text-based mockups and descriptions of all major screens in the FarmHub application.

---

## 1. Login Screen

```
┌─────────────────────────────────────────────────────────────┐
│                         FarmHub                              │
│                    [Logo: Leaf + Circuit]                    │
└─────────────────────────────────────────────────────────────┘

         ┌───────────────────────────────────────┐
         │                                       │
         │     🔐 Welcome Back, Farmer           │
         │                                       │
         │  ┌─────────────────────────────────┐  │
         │  │ 📱 Mobile Number                │  │
         │  │ [_______________________]       │  │
         │  └─────────────────────────────────┘  │
         │                                       │
         │  ┌─────────────────────────────────┐  │
         │  │ 🔒 Password                     │  │
         │  │ [_______________________] [👁]  │  │
         │  └─────────────────────────────────┘  │
         │                                       │
         │  [  Login with Password  ] (Green)    │
         │                                       │
         │  ──────── OR ────────                 │
         │                                       │
         │  [  Login with OTP  ] (Outline)       │
         │                                       │
         │  <Forgot Password?>                   │
         │                                       │
         │  ─────────────────────────────────    │
         │  Don't have an account?               │
         │  <Register as Farmer>                 │
         │                                       │
         └───────────────────────────────────────┘
```

**Features**:
- Dual login: Password or OTP
- Password visibility toggle
- Forgot password flow
- Link to registration

---

## 2. Farmer Registration (Step 1: Basic Info)

```
┌─────────────────────────────────────────────────────────────┐
│                    Farmer Registration                       │
└─────────────────────────────────────────────────────────────┘

Step 1 of 3         [●]───[○]───[○]

┌───────────────────────────────────────────────────────────┐
│                                                             │
│  Full Name *                                                │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ [____________________________________________]       │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  Mobile Number *                                            │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ +91 │ [__________________]                          │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  Email (Optional)                                           │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ [____________________________________________]       │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  Create Password *                                          │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ [____________________________________________] [👁]  │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
│  □ I agree to Terms & Conditions                            │
│                                                             │
│  [ Continue & Send OTP ] (Green, Full Width)                │
│                                                             │
│  ────────────────────────────────────────                   │
│  Already have an account? <Login Here>                      │
│                                                             │
└───────────────────────────────────────────────────────────┘
```

---

## 3. KYC Form (Step 4: Farm & Land Details)

```
┌─────────────────────────────────────────────────────────────┐
│                     KYC Update - Farm Details                │
└─────────────────────────────────────────────────────────────┘

Progress: [██████████──────────] 80%

Steps: [✓] Identity → [✓] Contact → [✓] Address → [●] Farm → [ ] Review

┌───────────────────────────────────────────────────────────┐
│ ℹ How it works: Add plot details and crops for that plot   │
│   You can add multiple plots.                              │
└───────────────────────────────────────────────────────────┘

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Added Farm Plots (2)

┌───────────────────────────────────────────────────────────┐
│ 🟢 Plot 1 - 5.5 acres (Owner)                         [×]  │
│    Irrigated: 3 acres, Rainfed: 2.5 acres • Loamy Soil    │
│                                                            │
│    🌾 Crops in this plot (2):                             │
│    [Rice (BG-1) • 3 acres] [Wheat • 2.5 acres]           │
└───────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────┐
│ 🟢 Plot 2 - 3.2 acres (Lease)                        [×]  │
│    Irrigated: 3.2 acres • Black Soil                      │
│                                                            │
│    🌾 Crops in this plot (1):                             │
│    [Cotton (Bt Cotton) • 3.2 acres]                      │
└───────────────────────────────────────────────────────────┘

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Add New Plot

Ownership Type *               Land Area (acres) *
[Select ▼]                     [______]

Irrigated Area     Rainfed Area      Soil Type
[______] acres     [______] acres    [Select ▼]

Water Source(s)
□ Borewell  □ Canal  □ Open Well  □ River  □ Pond

─────────────────────────────────────────────────────────────

🌱 Crops & Farming Practices

Crops Added (0)

┌──────────────────────────────────────────────────────────┐
│ ℹ Select multiple crops and add common details          │
│                                                          │
│ Select Crop(s) *                                         │
│ □ Rice    □ Wheat   □ Cotton   □ Sugarcane              │
│ □ Corn    □ Tomato  □ Potato   □ Onion                 │
│ □ Banana  □ Groundnut □ Soybean □ Chili                │
│                                                          │
│ ✓ 2 crops selected: Rice, Wheat                         │
│                                                          │
│ Variety/Hybrid        Season *         Area *            │
│ [BG-1, HD-2967]      [Kharif ▼]       [3] acres         │
│                                                          │
│ Sowing Date          Harvest Window   Practice           │
│ [Jun 15, 2025]       [Nov-Dec]        [Organic ▼]      │
│                                                          │
│ Major Problems Faced:                                    │
│ ☑ Pest Attack  □ Disease  ☑ Water Scarcity             │
│ □ Nutrition Deficiency  □ Low Market Price              │
│                                                          │
│ [Add 2 Crops] (Green Button)                            │
└──────────────────────────────────────────────────────────┘

[ Save Plot with 0 Crops ] (Disabled, Gray)
⚠ No crops added yet. Add at least one crop above.

[← Previous]                                    [Next Step →]
```

---

## 4. Device Setup Wizard

### Step 1: Tutorial

```
┌─────────────────────────────────────────────────────────────┐
│                   How to Register Your Device                │
└─────────────────────────────────────────────────────────────┘

          ┌───────────────────────────────────┐
          │                                   │
          │     📹 Video Tutorial             │
          │                                   │
          │   [YouTube: Device Setup Guide]   │
          │                                   │
          └───────────────────────────────────┘

Registration Steps:

┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐
│  1   │  │  2   │  │  3   │  │  4   │
│ Scan │  │Device│  │ Plot │  │Start │
│  QR  │  │Detect│  │Details│ │Monitor│
└──────┘  └──────┘  └──────┘  └──────┘

Use your camera to scan the QR code on your device
↓
Your device name will be automatically detected
↓
Select plot from KYC or enter new plot details
↓
Your device is ready to monitor your farm

┌──────────────────────────────────────────┐
│  [ Start Device Setup ] (Green, Large)   │
└──────────────────────────────────────────┘
```

### Step 2: Device Form

```
┌─────────────────────────────────────────────────────────────┐
│                     Add Plot Information                     │
└─────────────────────────────────────────────────────────────┘

✓ Device Detected: ESP32 Sensor Unit 1

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Select Plot *

[▼ ➕ Add New Plot (Enter Details Manually)          ]
   North Field A (P-001) - 5.5 acres - Rice, Wheat
   South Field B (P-002) - 3.2 acres - Cotton

✓ Plot details loaded from your KYC.
  All fields are pre-filled and read-only.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Plot Number *                Land Area (Acres) *
[P-001] (Disabled)          [5.5] (Disabled)

Plot Name *
[North Field A] (Disabled)

Select Crops *
┌──────────────────────────────────────────────────────────┐
│ 🌱 Rice    🌱 Wheat                                      │
└──────────────────────────────────────────────────────────┘

Soil Type *
[Loamy Soil ▼] (Disabled)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Location Details

State *                District *
[Karnataka ▼]          [Belgaum] (Disabled)

Taluk *                Village *
[Bailhongal]          [Managundi] (Disabled)

Full Address/Landmark *
[Near Water Tank, Managundi Village, Bailhongal] (Disabled)

[← Back]  [ Register Device ] (Green, Full Width)
```

---

## 5. Farmer Dashboard (Device Data)

```
┌─────────────────────────────────────────────────────────────┐
│  [≡ Menu]         My Devices         [🔔3] [👤 Profile]     │
└─────────────────────────────────────────────────────────────┘

Devices Overview

┌─────────────────────────────────────────────────────────────┐
│ 📊 Quick Stats                                               │
│                                                              │
│  Active Devices   Total Acres   Days Remaining  Crop Types  │
│      [  3  ]       [ 15.2 ]         [ 45 ]       [  5  ]   │
└─────────────────────────────────────────────────────────────┘

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

My Devices (3)

┌──────────────────────────────────────────────────────────┐
│ 🟢 ESP32 Sensor Unit 1              Last seen: 2 min ago  │
│────────────────────────────────────────────────────────  │
│                                                          │
│ Plot: North Field A (P-001) • 5.5 acres                 │
│ Crops: Rice, Wheat                                       │
│                                                          │
│ ┌──────────────┬──────────────┬──────────────┐          │
│ │ 💧 Moisture  │ 🌡️ Temp      │ 🌱 NPK       │          │
│ │    45%       │   28°C       │ N:120 P:80   │          │
│ │   Good ✓     │  Optimal ✓   │ K:100        │          │
│ └──────────────┴──────────────┴──────────────┘          │
│                                                          │
│ [View Details] [View Charts] [Download Report]          │
└──────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────┐
│ 🟢 ESP32 Sensor Unit 2              Last seen: 5 min ago  │
│────────────────────────────────────────────────────────  │
│                                                          │
│ Plot: South Field B (P-002) • 3.2 acres                 │
│ Crops: Cotton                                            │
│                                                          │
│ ┌──────────────┬──────────────┬──────────────┐          │
│ │ 💧 Moisture  │ 🌡️ Temp      │ 🌱 NPK       │          │
│ │    32%       │   32°C       │ N:140 P:90   │          │
│ │   Low ⚠️     │  High ⚠️     │ K:110        │          │
│ └──────────────┴──────────────┴──────────────┘          │
│                                                          │
│ ⚠️ 2 Active Alerts                                       │
│ • Low soil moisture - Irrigation needed                  │
│ • High temperature - Check for heat stress               │
│                                                          │
│ [View Details] [View Charts] [Download Report]          │
└──────────────────────────────────────────────────────────┘

[ + Setup New Device ] (Green, Bottom Right, Floating)
```

---

## 6. Device Data Details Screen

```
┌─────────────────────────────────────────────────────────────┐
│  [← Back]    ESP32 Sensor Unit 1         Last update: Now   │
└─────────────────────────────────────────────────────────────┘

North Field A (P-001) • 5.5 acres • Rice, Wheat

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Live Sensor Data

┌─────────────┬─────────────┬─────────────┬─────────────┐
│ 💧 Moisture │ 🌡️ Soil Temp│ 🌡️ Air Temp │ 💨 Humidity │
│             │             │             │             │
│    45%      │    26°C     │    28°C     │    65%      │
│   Normal    │  Optimal    │  Optimal    │  Normal     │
│                                                        │
│  [━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━]  │
│  35%  40%  45%  50%  55%                               │
│  ▲Low      ▲Current      ▲High                         │
└─────────────┴─────────────┴─────────────┴─────────────┘

┌─────────────┬─────────────┬─────────────┬─────────────┐
│ 🌱 Nitrogen │ 🌱 Phosphorus│ 🌱 Potassium│ 🌧️ Rainfall│
│             │             │             │             │
│  120 ppm    │   80 ppm    │  100 ppm    │   0 mm      │
│   Good      │  Moderate   │   Good      │  No rain    │
└─────────────┴─────────────┴─────────────┴─────────────┘

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Historical Data

Time Range: [7 Days ▼] [30 Days] [90 Days] [Custom]

┌──────────────────────────────────────────────────────────┐
│                Soil Moisture Trend                       │
│  %                                                       │
│  60├─┐                                                   │
│  55│  ╲                          ╭─╮                    │
│  50│   ╲      ╭──╮          ╭───╯  ╰─╮                 │
│  45│    ╲   ╭─╯   ╰─╮    ╭─╯          ╰─╮              │
│  40│     ╰─╯         ╰───╯                ╰──           │
│  35│                                                     │
│    └┬────┬────┬────┬────┬────┬────┬────┬               │
│     Mon  Tue  Wed  Thu  Fri  Sat  Sun                  │
│                                                          │
│  💡 Recommendation: Moisture levels are stable.         │
│     No irrigation needed in next 2 days.                │
└──────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────┐
│                 Temperature Trend                        │
│  °C                                                      │
│  35├─╮     ╭──╮                         ╭──╮            │
│  30│  ╰───╯   ╰─╮                  ╭───╯   ╰──          │
│  25│             ╰─╮            ╭─╯                     │
│  20│                ╰──────────╯                        │
│    └┬────┬────┬────┬────┬────┬────┬────┬               │
│     Mon  Tue  Wed  Thu  Fri  Sat  Sun                  │
│                                                          │
│  💡 Recommendation: Temperature within optimal range.   │
│     No action needed.                                    │
└──────────────────────────────────────────────────────────┘

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Crop Analysis for Rice

Health Score: 85/100 🟢 Good

┌──────────────────────────────────────────────────────────┐
│ ✓ Soil moisture optimal for vegetative stage            │
│ ✓ Temperature suitable for growth                       │
│ ✓ NPK levels adequate                                   │
│ ⚠️ Monitor for pest activity (monsoon season)           │
│ 💡 Consider applying potassium boost in 2 weeks         │
└──────────────────────────────────────────────────────────┘

[Download PDF Report] [Share Data] [Set Alerts]
```

---

## 7. Crop Library

```
┌─────────────────────────────────────────────────────────────┐
│  [≡]        📚 Crops Knowledge Library           [🔍] [👤]  │
└─────────────────────────────────────────────────────────────┘

Comprehensive information about crops, cultivation,
pest & disease management

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

┌──────────────────────────────────────────────────────────┐
│ 🔍 [Search crops...                              ] [🔍]  │
│                                                          │
│ Filter:  [All] [Cereal] [Vegetable] [Fiber] [Cash Crop] │
└──────────────────────────────────────────────────────────┘

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

┌─────────┬─────────┬─────────┬─────────┐
│   🌾    │   🌾    │   🌸    │   🍅    │
│         │         │         │         │
│  Rice   │  Wheat  │ Cotton  │ Tomato  │
│         │         │         │         │
│ Cereal  │ Cereal  │  Fiber  │Vegetable│
│         │         │         │         │
│120-150  │110-130  │150-180  │ 90-120  │
│  days   │  days   │  days   │  days   │
│         │         │         │         │
│[View ➜] │[View ➜] │[View ➜] │[View ➜] │
└─────────┴─────────┴─────────┴─────────┘

┌─────────┬─────────┬─────────┬─────────┐
│   🌽    │   🎋    │   🥔    │   🧅    │
│         │         │         │         │
│  Corn   │Sugarcane│ Potato  │ Onion   │
│         │         │         │         │
│ Cereal  │  Cash   │Vegetable│Vegetable│
│         │         │         │         │
│ 90-120  │10-12 mo │ 90-120  │120-150  │
│  days   │         │  days   │  days   │
│         │         │         │         │
│[View ➜] │[View ➜] │[View ➜] │[View ➜] │
└─────────┴─────────┴─────────┴─────────┘

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

┌──────────────────────────────────────────────────────────┐
│ ℹ️  Can't Find Your Crop?                                │
│                                                          │
│ We're constantly adding more crops to our library.       │
│ Request information about a specific crop.               │
│                                                          │
│              [+ Request Crop Info]                       │
└──────────────────────────────────────────────────────────┘
```

---

## 8. Crop Information Detail

```
┌─────────────────────────────────────────────────────────────┐
│  [← Back]              🌾 Rice                  [🔖 Save]    │
└─────────────────────────────────────────────────────────────┘

                         🌾
                    Rice (Oryza sativa)

                Cereal • Kharif/Rabi • 120-150 days

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Tabs: [Overview] [Cultivation] [Pests] [Diseases] [Harvesting]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Overview

Rice is the staple food crop for more than half of the world's
population. It is grown in wetland conditions and requires
specific temperature and water management.

┌──────────────────────────────────────────────────────────┐
│ 🌡️ Climate Requirements                                  │
│    Temperature: 20-35°C                                  │
│    Rainfall: 1000-2000 mm                                │
│    Humidity: 60-80%                                       │
│                                                          │
│ 🏔️ Soil Requirements                                     │
│    Type: Clay loam, silt loam                           │
│    pH: 5.5-7.5                                          │
│    Drainage: Poor (for wetland rice)                    │
└──────────────────────────────────────────────────────────┘

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Major Pests (4)

┌──────────────────────────────────────────────────────────┐
│ 🐛 Stem Borer                                            │
│                                                          │
│ Symptoms:                                                 │
│ • Dead hearts in vegetative stage                        │
│ • White ears in reproductive stage                       │
│ • Drying of central leaves                              │
│                                                          │
│ Control Measures:                                         │
│ ✓ Use resistant varieties                               │
│ ✓ Apply Cartap Hydrochloride 4G @ 10 kg/hectare        │
│ ✓ Use light traps to monitor adult moths               │
│ ✓ Spray Chlorantraniliprole 18.5% SC                   │
│                                                          │
│ Preventive Measures:                                      │
│ • Destroy crop residues                                  │
│ • Maintain proper plant spacing                         │
│ • Avoid over-fertilization                              │
└──────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────┐
│ 🐛 Brown Planthopper                                     │
│                                                          │
│ [View Details ▼]                                         │
└──────────────────────────────────────────────────────────┘

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Major Diseases (3)

┌──────────────────────────────────────────────────────────┐
│ 🦠 Blast Disease                                         │
│                                                          │
│ [View Details ▼]                                         │
└──────────────────────────────────────────────────────────┘

[Download PDF Guide] [Share via WhatsApp]
```

---

## 9. Farmer Profile

```
┌─────────────────────────────────────────────────────────────┐
│  [← Back]          My Profile                  [⚙️ Settings] │
└─────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────┐
│                                                          │
│                    [Cover Image: Farm]                   │
│                                                          │
│    ┌────┐                                                │
│    │ RS │  Ramesh Sharma                                │
│    └────┘  ID: FARM-2024-001234                         │
│            📞 +91 98765 43210                           │
│            ✉️  ramesh@example.com                       │
│                                                          │
│            [✓ KYC Verified] [👑 Premium Plan]           │
└──────────────────────────────────────────────────────────┘

Tabs: [Overview] [Devices (3)] [Subscription] [KYC Details]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Quick Stats

┌──────────┬──────────┬──────────┬──────────┐
│ Active   │  Total   │   Days   │  Crop    │
│ Devices  │  Acres   │Remaining │  Types   │
│          │          │          │          │
│    3     │   15.2   │    45    │    5     │
└──────────┴──────────┴──────────┴──────────┘

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Recent Alerts (3)

⚠️  Low Soil Moisture                     2 hours ago
    North Field A • Action needed

ℹ️   Subscription Renewal                 1 day ago
    Renews in 45 days

✓   Device Online                         3 hours ago
    ESP32 Unit 2 • All systems normal

                    [View All Alerts →]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Farm Plots (3)

📍 North Field A • 5.5 acres • Rice, Wheat
📍 South Field B • 3.2 acres • Cotton
📍 East Field C • 6.5 acres • Sugarcane, Corn

                 [View All Plots →]
```

---

## 10. Admin Dashboard

```
┌─────────────────────────────────────────────────────────────┐
│  FarmHub Admin          [🔔 5]          [Admin] [Logout]     │
└─────────────────────────────────────────────────────────────┘

Dashboard Overview

┌──────────┬──────────┬──────────┬──────────┐
│  Total   │ Active   │ Pending  │  Active  │
│ Farmers  │ Devices  │   KYC    │  Subs    │
│          │          │          │          │
│  1,250   │  2,340   │    45    │   987    │
│  +15↗    │  +23↗    │   -5↘    │  +12↗    │
└──────────┴──────────┴──────────┴──────────┘

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

┌────────────────────────────────────────┐
│  Pending Tasks                         │
│                                        │
│  [45] KYC Verifications Pending        │
│  [12] Device Assignment Requests       │
│  [ 8] Subscription Renewals Due        │
│  [ 3] Support Tickets Open             │
└────────────────────────────────────────┘

┌────────────────────────────────────────┐
│  Revenue This Month                    │
│                                        │
│  ₹ 3,45,600                            │
│  +18% vs last month                    │
│                                        │
│  [View Detailed Report →]             │
└────────────────────────────────────────┘

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Recent Registrations

┌──────────────────────────────────────────────────────────┐
│ Ramesh Kumar          Karnataka      Registered 2h ago   │
│ KYC: Pending         [View] [Verify KYC] [Assign Device] │
└──────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────┐
│ Priya Sharma         Maharashtra    Registered 5h ago   │
│ KYC: Submitted       [View] [Verify KYC] [Assign Device] │
└──────────────────────────────────────────────────────────┘

                    [View All Farmers →]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Quick Actions

[+ Add New Device] [+ Create Subscription] [+ Add Crop to Library]
```

---

## Design System

### Color Palette

```
Primary Green:     #10b981  ████████
Dark Green:        #059669  ████████
Success:           #22c55e  ████████
Warning:           #f59e0b  ████████
Danger:            #ef4444  ████████
Info:              #3b82f6  ████████
Light Gray:        #f3f4f6  ████████
Dark Gray:         #6b7280  ████████
```

### Typography

```
Headings:    Font: Inter, Weight: 700 (Bold)
Body:        Font: Inter, Weight: 400 (Regular)
Small Text:  Font: Inter, Weight: 400, Size: 12px
```

### Component Sizes

```
Button Heights:
- Small:   32px
- Medium:  40px
- Large:   48px

Border Radius:
- Cards:   15px
- Buttons: 10px (25px for pills)
- Inputs:  8px

Shadows:
- Small:   0 1px 3px rgba(0,0,0,0.1)
- Medium:  0 4px 6px rgba(0,0,0,0.1)
- Large:   0 10px 25px rgba(0,0,0,0.15)
```

---

**Document Version**: 1.0
**Last Updated**: December 2025
**Designer**: FarmHub UX Team
