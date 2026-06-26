import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {

  apiKey: "AIzaSyCTeq9txe3qXsv64L_pC_Ujvdb3yiNjKD0",

  authDomain: "rapidlan.firebaseapp.com",

  projectId: "rapidlan",

  storageBucket: "rapidlan.firebasestorage.app",

  messagingSenderId: "473432837161",

  appId: "1:473432837161:web:b84fffb8b5e29d578ca038"

};

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)
