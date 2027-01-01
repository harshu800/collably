# Testing Profile Completion Notification

## How to Test

### 1. **Check the Test Page**
Navigate to: `/test-notification` (works for both creators and brands)

This page shows:
- Your current role
- Profile completion percentage
- Missing items list
- Raw profile data
- Expected behavior

### 2. **Check Browser Console**
Open DevTools (F12) and look for console logs with 🔔 emoji:
```
🔔 Profile Completion Debug: {
  role: "creator",
  percent: 42,
  isComplete: false,
  missingItems: ["Add a profile photo", "Add your Instagram handle", ...],
  isDismissed: false,
  willShowNotification: true
}
```

### 3. **Test Scenarios**

#### **Scenario A: Incomplete Profile (New User)**
1. Sign up as a new creator/brand
2. Complete onboarding but skip profile fields
3. Go to dashboard - **notification should appear at top**
4. Should show missing items and completion percentage
5. Console should log `willShowNotification: true`

#### **Scenario B: Dismiss Notification**
1. See notification on dashboard
2. Click the X button (top right)
3. Notification disappears immediately
4. Refresh page - **notification reappears** (localStorage persists)
5. Check localStorage:
   - Open DevTools → Application → Local Storage
   - Find key: `profile-completion-dismissed-{your-user-id}`
   - Value should be `"true"`

#### **Scenario C: Complete Profile**
1. See notification with missing items
2. Go to profile page (click "Complete profile" button)
3. Fill in ALL missing fields
4. Save profile
5. Return to dashboard - **notification is gone**
6. localStorage dismissal key is automatically cleared
7. Console should log `isComplete: true`

#### **Scenario D: Existing User with Incomplete Profile**
This is your main concern - testing with real users:

**For Creators:**
Required fields (7):
- ✅ Profile photo (`avatar_file_id`)
- ✅ Display name (`display_name`)
- ✅ Bio (`bio`)
- ✅ At least one niche (`niches` array)
- ✅ At least one language (`languages` array)
- ✅ Instagram handle (`social_handles` with platform="instagram")
- ✅ At least one portfolio link (`portfolio_links` array)

**For Brands:**
Required fields (5):
- ✅ Company logo (`logo_file_id`)
- ✅ Company name (`company_name`)
- ✅ Industry (`industry`)
- ✅ Contact name (`contact_name`)
- ✅ Contact email (`contact_email`)

**Testing Steps:**
1. Log in as existing user
2. Check `/test-notification` page to see what's missing
3. Go to dashboard - notification should appear with exact missing items
4. Complete one field at a time
5. Refresh dashboard - percentage should increase
6. Complete all fields
7. Dashboard refreshes - notification gone

### 4. **Check Different Dashboard Pages**

The notification should appear on:
- ✅ `/creator/overview` or `/brand/overview`
- ✅ `/creator/collaborations` or `/brand/collaborations`
- ✅ Any other dashboard page

The notification should NOT appear on:
- ❌ `/creator/onboarding` (onboarding page)
- ❌ Admin dashboard (if you have admin role)
- ❌ When profile is 100% complete
- ❌ After dismissal (until next login/page reload)

### 5. **Verify Styling**

The notification should:
- Have cream background (`bg-brand-cream`)
- Green leaf color for button and accents (`brand-leaf`)
- Be mobile responsive
- Have proper spacing (mb-6)
- Show percentage badge
- Have dismiss X button in top-right
- Be accessible (screen readers)

## Quick Verification Checklist

For each user type, verify:

### Creator Account
- [ ] Empty profile shows 0% completion with 7 items
- [ ] Notification appears on dashboard
- [ ] All 7 items listed correctly
- [ ] Dismiss button works
- [ ] Notification reappears after refresh
- [ ] Completing fields increases percentage
- [ ] 100% completion hides notification
- [ ] Console logs show correct data

### Brand Account  
- [ ] Empty profile shows 0% completion with 5 items
- [ ] Notification appears on dashboard
- [ ] All 5 items listed correctly
- [ ] Dismiss button works
- [ ] Notification reappears after refresh
- [ ] Completing fields increases percentage
- [ ] 100% completion hides notification
- [ ] Console logs show correct data

## Troubleshooting

**Notification doesn't appear:**
1. Check console for errors
2. Verify user has incomplete profile at `/test-notification`
3. Check localStorage - clear dismissal key if needed
4. Verify role is not "admin"
5. Verify not on onboarding page

**Notification appears but empty:**
1. Check console logs for profile data
2. Verify API returns profile data correctly
3. Check network tab for `/me/profile` response

**Dismissal doesn't persist:**
1. Check localStorage permissions
2. Verify userId is not empty string
3. Check browser privacy settings

**Notification doesn't disappear after completing profile:**
1. Verify ALL required fields are filled
2. Check `/test-notification` for completion status
3. Hard refresh browser (Ctrl+Shift+R)
4. Check if profile save API succeeded

## Production Monitoring

Once deployed, monitor:
1. **Error tracking** - Any console errors related to profile completion
2. **Analytics** - How many users see the notification
3. **Conversion** - How many complete their profiles after seeing it
4. **Dismissal rate** - How many dismiss vs complete

## Removing Debug Logs

Before production, remove this debug effect from `frontend/app/(dashboard)/layout.tsx`:

```typescript
// Debug logging - remove after verification
React.useEffect(() => {
  if (process.env.NODE_ENV === "development" && profileCompletion) {
    console.log("🔔 Profile Completion Debug:", {...});
  }
}, [profileCompletion, shouldHideNotification, meQuery.data?.role]);
```

The test page can stay - it's useful for support debugging.
