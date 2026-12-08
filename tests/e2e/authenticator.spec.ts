import {test,expect} from "@playwright/test"
test("pending authenticator shows setup before code",async({page})=>{
test.skip(!process.env.NEXT_PUBLIC_SUPABASE_URL,"Requires a configured web build")
const user={id:"test",email:"test@example.invalid",factors:[{factor_type:"totp",status:"unverified",id:"pending"}]}
await page.route("**/auth/v1/**",route=>{
const path=new URL(route.request().url()).pathname
const json=path.endsWith("/token")?{user,access_token:"fake",refresh_token:"fake",expires_in:3600,token_type:"bearer"}:path.endsWith("/factors")?{id:"mock",type:"totp",totp:{secret:"MOCKONLY",qr_code:'<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect width="100" height="100" fill="#123456"/></svg>'}}:user
return route.fulfill({json})
})
await page.route("**/api/pilot",r=>r.fulfill({status:403,json:"mfa"}))
await page.goto("/en/admin")
await page.locator("[name=email]").fill(user.email)
await page.locator("[name=password]").fill("test-only")
await page.getByRole("button",{name:"Sign in"}).click()
await page.getByRole("button",{name:"Set up authenticator"}).click()
await expect(page.locator("img")).toHaveJSProperty("naturalWidth",100)
await page.locator("summary").click()
await expect(page.locator("code")).toHaveText("MOCKONLY")
await expect(page.locator("[name=code]")).toBeVisible()
})