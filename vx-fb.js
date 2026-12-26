// Firebase مشترك لصفحات الوصول
const V="https://www.gstatic.com/firebasejs/10.12.2/firebase-";
export const [A,Au,F]=await Promise.all(["app","auth","firestore"].map(m=>import(V+m+".js")));
export const app=A.getApps()[0]||A.initializeApp({apiKey:"AIzaSyDcRn9c0mtFmGt_fKZh5KKEM6_kbZq6_e0",authDomain:"vyroxx-it.firebaseapp.com",projectId:"vyroxx-it",appId:"1:546399615544:web:5da34c579291fdc0c6c4cd"});
export const db=F.getFirestore(app),auth=Au.getAuth(app);
export const lang=()=>{let l;try{l=localStorage.getItem("vx-lang")}catch(e){}return["ar","en","fr","es"].includes(l)?l:"en"};
export const login=()=>Au.signInWithPopup(auth,new Au.GoogleAuthProvider());
