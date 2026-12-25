// استعمال: const api = vxAccess(db, auth)
import {doc,writeBatch,setDoc,getDoc,increment,serverTimestamp,Timestamp}
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export function vxAccess(db, auth){
  return {
    async redeem(code){
      const u = auth.currentUser, c = code.trim().toUpperCase(), b = writeBatch(db);
      const k = (await getDoc(doc(db,"accessCodes",c))).data();
      if(!k) throw new Error("invalid-code");
      const {product, accessUntil} = k;
      b.update(doc(db,"accessCodes",c), {uses: increment(1)});
      b.set(doc(db,"accessCodes",c,"redemptions",u.uid), {email:u.email, at:serverTimestamp()});
      b.set(doc(db,"entitlements",`${u.uid}_${product}`), {uid:u.uid, product, code:c, expiresAt:accessUntil});
      await b.commit();
    },
    request(product, {name,phone,via,message=""}){
      const u = auth.currentUser;
      return setDoc(doc(db,"accessRequests",`${u.uid}_${product}`),
        {uid:u.uid,email:u.email,product,name,phone,via,message,status:"pending",createdAt:serverTimestamp()});
    },
    // للإدارة فقط
    async createCode(product, {maxUses=1, redeemDays=30, accessUntil=null}={}){
      const A="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      const c="VXA-"+[...crypto.getRandomValues(new Uint8Array(16))].map(n=>A[n%32]).join("");
      await setDoc(doc(db,"accessCodes",c), {product,maxUses,uses:0,accessUntil,revoked:false,
        redeemBy:Timestamp.fromMillis(Date.now()+redeemDays*864e5), createdAt:serverTimestamp()});
      return c;
    }
  };
}
