const q=(q,options,correct,explanation)=>({q,options,correct,explanation});
export const quizBank={
 "JEE Main":[
 q("If f(x)=x²+3x, what is f'(2)?",["4","7","9","10"],1,"f'(x)=2x+3, so f'(2)=7."),
 q("A body starts from rest and accelerates at 2 m/s² for 3 s. Its final speed is",["3 m/s","5 m/s","6 m/s","9 m/s"],2,"v=u+at=0+2×3=6 m/s."),
 q("The number of moles in 18 g of water is approximately",["0.5","1","2","18"],1,"Water has molar mass about 18 g/mol."),
 q("The roots of x²−5x+6=0 are",["1 and 6","−2 and −3","2 and 3","−1 and −6"],2,"Factor as (x−2)(x−3)."),
 q("For two resistors of 2 Ω and 3 Ω in series, the equivalent resistance is",["1.2 Ω","5 Ω","6 Ω","0.5 Ω"],1,"Series resistances add.")
 ],
 "NEET UG":[
 q("Which organelle is a major site of aerobic ATP production?",["Ribosome","Mitochondrion","Golgi apparatus","Nucleus"],1,"Mitochondria produce most ATP during aerobic respiration."),
 q("The functional unit of the kidney is the",["Neuron","Alveolus","Nephron","Villus"],2,"The nephron filters and processes the blood filtrate."),
 q("DNA contains which base in place of uracil?",["Thymine","Cytosine","Guanine","Adenine"],0,"DNA uses thymine, while RNA uses uracil."),
 q("Which blood component mainly helps clotting?",["Red blood cells","Platelets","Plasma water","Neutrophils"],1,"Platelets help form the initial clot."),
 q("In photosynthesis, oxygen released comes mainly from",["Carbon dioxide","Water","Glucose","Chlorophyll"],1,"Water is split during the light reactions.")
 ],
 "NDA / NA":[
 q("The value of sin 30° is",["0","1/2","√3/2","1"],1,"The standard trigonometric value is 1/2."),
 q("Which sentence is grammatically correct?",["They is ready.","They are ready.","They am ready.","They be ready yesterday."],1,"The plural subject 'they' takes 'are'."),
 q("Which is the largest planet in the Solar System?",["Earth","Saturn","Jupiter","Mars"],2,"Jupiter has the largest diameter."),
 q("If 3x=21, x equals",["6","7","8","9"],1,"Divide both sides by 3."),
 q("A synonym of 'brief' is",["Long","Concise","Noisy","Certain"],1,"Concise means short and clear.")
 ],
 "BTech foundations":[
 q("A stack follows which principle?",["FIFO","LIFO","Random access","Sorted order"],1,"A stack removes the most recently added item first."),
 q("Which SQL clause filters rows before grouping?",["ORDER BY","WHERE","HAVING","SELECT"],1,"WHERE filters individual rows before GROUP BY."),
 q("Binary 1010 equals decimal",["8","9","10","12"],2,"1×8+0×4+1×2+0×1=10."),
 q("The average time complexity of binary search on a sorted array is",["O(n²)","O(n)","O(log n)","O(1)"],2,"Each step halves the search space."),
 q("In a Python list, the first index is",["−1","0","1","2"],1,"Python sequences use zero-based indexing.")
 ],
 "Class 10 CBSE":[
 q("The chemical symbol for sodium is",["So","Na","S","N"],1,"Sodium is represented by Na."),
 q("The roots of x²−9=0 are",["3 only","−3 only","3 and −3","9 and −9"],2,"x²=9 gives x=±3."),
 q("The SI unit of electric current is",["Volt","Watt","Ampere","Ohm"],2,"Current is measured in amperes."),
 q("The green pigment in leaves is",["Melanin","Chlorophyll","Haemoglobin","Carotene"],1,"Chlorophyll absorbs light for photosynthesis."),
 q("A convex lens generally converges rays that are",["Parallel to its principal axis","All diverging","Always vertical","Reflected"],0,"Parallel incident rays converge at the principal focus.")
 ],
 "Class 12 CBSE":[
 q("The derivative of x³ is",["x²","3x²","3x","x⁴/4"],1,"Apply the power rule."),
 q("The SI unit of electric potential is",["Ampere","Volt","Coulomb","Tesla"],1,"Potential difference is measured in volts."),
 q("Which molecule stores hereditary information in most organisms?",["DNA","Starch","Cellulose","Water"],0,"DNA carries genetic information in most organisms."),
 q("An ideal gas obeys",["PV=nRT","P=nRTV","P=V/nRT","PV=RT/n"],0,"The ideal gas law is PV=nRT."),
 q("The pH of a neutral aqueous solution at 25°C is approximately",["0","5","7","14"],2,"At 25°C neutral water has pH about 7.")
 ],
 "State competitive basics":[
 q("25% of 240 is",["40","50","60","80"],2,"One quarter of 240 is 60."),
 q("The next number in 2, 4, 8, 16 is",["18","24","30","32"],3,"Each term doubles."),
 q("A train travels 120 km in 2 hours. Its average speed is",["40 km/h","60 km/h","90 km/h","240 km/h"],1,"Speed=distance/time=60 km/h."),
 q("The opposite of 'expand' is",["Extend","Contract","Increase","Open"],1,"Contract means become smaller."),
 q("If every square is a rectangle, a square is",["Always a rectangle","Never a rectangle","Only sometimes a rectangle","A circle"],0,"A square meets the definition of a rectangle.")
 ]
};
