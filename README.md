\->to calculate the sum of rows

then you can use np.sum(array, axis=1)

\->to calculate the sum column wise then we can use

np.sum(array, axis=0)

\->num = 12.3

print(f"{num:.2f}")  # 12.30







&#x20;# Convert the given list into a NumPy array 

&#x20;   a = np.array(L)

&#x20;   # Create a one-dimensional array of n zeros

&#x20;   b = np.zeros(n)

&#x20;   # Create a one-dimensional array of m ones 

&#x20;   c= np.ones(m)

&#x20;   # Create consecutive integers starting from 0 and ending before n 

&#x20;   d = np.arange(n)

&#x20;   # Create even integers starting from 0 and ending before n 

&#x20;   e = np.arange(0, n, 2)



&#x20;# Find the number of dimensions of the array

&#x20;   a = A.ndim

&#x20;   # Find the number of rows and columns of the array

&#x20;   b = np.shape(A)

&#x20;   # Find the total number of elements in the array

&#x20;   c = np.size(A)

&#x20;   # Find the data type of the elements stored in the array

&#x20;   d = A.dtype

&#x20;   # Find the number of bytes occupied by each element

&#x20;   e = A.itemsize



&#x20;   # Generate equally spaced values between start and stop

&#x20;   a = np.linspace(start, stop, num)

&#x20;   # Generate random integers using the given fixed seed    

&#x20;   np.random.seed(seed)

&#x20;   b = np.random.randint(low, high, count)

&#x20;   # Create a square array with ones on the main diagonal   

&#x20;   c = np.eye(n)

&#x20;   # Create an array of the given shape filled with value    

&#x20;   d = np.full((rows, cols), value)

&#x20;   # Create a square array using diagonal as the main diagonal

&#x20;   e = np.diag(diagonal)



&#x20;   # Convert the array into 8-bit integer values

&#x20;   a = A.astype(np.int8)

&#x20;   # Convert the array into 16-bit integer values

&#x20;   b = A.astype(np.int16)

&#x20;   # Convert the array into 32-bit floating-point values

&#x20;   c = A.astype(np.float32)

&#x20;   # Convert the array into 64-bit floating-point values

&#x20;   d = A.astype(np.float64)

&#x20;   # Convert the array into Boolean values

&#x20;   e = A.astype(bool)



&#x20;   # Retrieve the first element of the array

&#x20;   a = A\[0]

&#x20;   # Retrieve the last element of the array

&#x20;   b = A\[-1]

&#x20;   # Retrieve the element present at index 4

&#x20;   c = A\[4]

&#x20;   # Extract elements from index 2 up to, but not including, index 7

&#x20;   d = A\[2:7]

&#x20;   # Extract every second element starting from index 1

&#x20;   e = A\[1::2]



&#x20;   # Retrieve the element located at index \[1, 2]

&#x20;   a = A\[1, 2]

&#x20;   # Retrieve the first row of the array

&#x20;   b = A\[0, :]

&#x20;   # Retrieve the last column of the array

&#x20;   c = A\[:, -1]

&#x20;   # Extract rows with indices 1 and 2, and columns with indices 0, 1, and 2

&#x20;   d = A\[1:3, 0:3]

&#x20;   # Extract every second row starting from row index 0

&#x20;   e = A\[::2, :]



&#x20;   # Extract all elements greater than 50

&#x20;   a = A\[A>50]

&#x20;   # Extract all elements between 30 and 70, including both limits

&#x20;   b = A\[(A>30)\&(A<70)]

&#x20;   # Extract elements that are both even and greater than 40

&#x20;   c= A\[(A%2==0)\&(A>40)]

&#x20;   # Extract elements that are either less than 30 or greater than 80    

&#x20;   d = A\[(A<30) | (A>80)]

&#x20;   # Extract elements that are not divisible by 3

&#x20;   e = A\[A % 3 != 0]



&#x20;   # Reshape the array into 2 rows and 5 columns 

&#x20;   a = A.reshape(2, 5)

&#x20;   # Reshape the array into 5 rows and 2 columns    

&#x20;   b = A.reshape(5, 2)

&#x20;   # Reshape the array into 2 rows and 5 columns, then transpose it   

&#x20;   c = A.reshape(2, 5).T

&#x20;   # Convert the array into a one-dimensional array

&#x20;   d = A.flatten()

&#x20;   # Create integers from 1 to 12 and reshape them into 3 rows and 4 columns

&#x20;   e = np.arange(1, 13)

&#x20;   e = e.reshape(3, 4)



&#x20;   A = np.array(A)

&#x20;   # Calculate the sum of all elements in the array

&#x20;   a = np.sum(A)

&#x20;   # Calculate the mean of each row

&#x20;   b = np.mean(A, axis = 1)

&#x20;   # Find the minimum value of each column

&#x20;   c = np.min(A, axis = 0)

&#x20;   # Find the index of the maximum value in each row

&#x20;   d = np.argmax(A, axis = 1)

&#x20;   # Calculate the median of each column

&#x20;   e = np.median(A, axis = 0)



&#x20;   # Add the scalar value to every element of the 2-D array

&#x20;   a = A+scalar

&#x20;   # Add the 1-D array B to every row of A

&#x20;   b = A + B

&#x20;   # Subtract the 1-D array B from every row of A

&#x20;   c = A-B

&#x20;   # Subtract the 2-D column array C from A

&#x20;   d = A-C

&#x20;   # Multiply A by the 1-D array B, so each column uses its corresponding value

&#x20;   e = A\*B



&#x20;   # Sort all elements of the 1-D array A in ascending order

&#x20;   a = np.sort(A)

&#x20;   # Sort all elements of the 1-D array A in descending order 

&#x20;   b = np.sort(A)\[::-1]

&#x20;   # Sort every row of the 2-D array B independently in ascending order

&#x20;   c= np.sort(B, axis = 1)

&#x20;   # Sort every column of the 2-D array B independently in ascending order

&#x20;   d= np.sort(B, axis = 0)

&#x20;   # Find the indices of A that would arrange A in ascending order

&#x20;   e = np.argsort(A)



=============================================================================================

&#x09;				pandas

=============================================================================================





&#x20;   # 1. Created\_Series (Create standard Series from list)

&#x20;   a = pd.Series(data\_list)

&#x20;   # 2. Element\_At\_Pos (Access element at given integer position)

&#x20;   b = data\_list\[pos]

&#x20;   # 3. Custom\_Indexed\_Series (Create Series with custom index)

&#x20;   c = pd.Series(data\_list,index = custom\_indices )

&#x20;   # 4. Element\_By\_Custom\_ID (Access element using custom label)

&#x20;   d = c.loc\[target\_id]

&#x20;   # 5. Series\_Mean\_Score (Calculate mean aggregate of custom-indexed series)

&#x20;   e = c.mean()





&#x20;   # 1. Created\_DataFrame (Create DataFrame using dictionary)

&#x20;   a = pd.DataFrame(data\_dict)

&#x20;   # 2. DataFrame\_Shape (Tuple of shape/dimensions)

&#x20;   b = a.shape

&#x20;   # 3. Total\_Rows\_Count (Integer count of rows)

&#x20;   c= a.shape\[0]

&#x20;   # 4. Total\_Columns\_Count (Integer count of columns)

&#x20;   d =a.shape\[1]

&#x20;   # 5. Column\_Dtypes\_Series (Series containing dtypes of all columns)

&#x20;   e = a.dtypes





&#x20;   # 1. Top\_3\_Rows (First 3 rows of DataFrame)

&#x20;   a = target\_df.head(3)

&#x20;   # 2. Bottom\_3\_Rows (Last 3 rows of DataFrame)

&#x20;   b= target\_df.tail(3)

&#x20;   # 3. Sample\_Exact\_Rows (Random sample of 3 rows with fixed random\_state=42)

&#x20;   c = target\_df.sample(n = 3, random\_state=42)

&#x20;   # 4. Column\_Names\_Index (Index object of column names)

&#x20;   d = target\_df.columns

&#x20;   # 5. DataFrame\_Shape (Tuple representing dimensions of DataFrame)

&#x20;   e = target\_df.shape



&#x20;   # 1. Math\_Score\_Series (Select 'Math\_Score' column as Series)

&#x20;   a = target\_df\["Math\_Score"]

&#x20;   # 2. Math\_Score\_DF (Select 'Math\_Score' column as 1-column DataFrame)

&#x20;   b = target\_df\[\["Math\_Score"]]

&#x20;   # 3. Math\_Science\_DF (Select 'Math\_Score' and 'Science\_Score' columns as DataFrame)

&#x20;   c = target\_df\[\["Math\_Score", "Science\_Score"]]

&#x20;   # 4. ID\_and\_Grade\_DF (Select 'Student\_ID' and 'Grade' columns as DataFrame)

&#x20;   d = target\_df\[\["Student\_ID", "Grade"]]

&#x20;   # 5. All\_Scores\_DF (Select 'Math\_Score', 'Science\_Score', and 'English\_Score' as DataFrame)

&#x20;   e = target\_df\[\["Math\_Score", "Science\_Score", "English\_Score"]]





&#x20;   # 1. Row\_By\_Label\_DF (Select row at index label 1 as DataFrame using loc)

&#x20;   a = df.iloc\[\[1]]

&#x20;   # 2. Rows\_By\_Pos\_DF (Select first 3 rows using iloc)

&#x20;   b = df.iloc\[0:3]

&#x20;   # 3. Specific\_Cell\_Value (Select scalar value at row index 2, column 'Math\_Score' using loc)

&#x20;   c = df.loc\[2,"Math\_Score"]

&#x20;   # 4. Sub\_Grid\_Loc\_DF (Select row labels 0:2 and columns 'Math\_Score':'Science\_Score' using loc)

&#x20;   d = df.loc\[0:2, "Math\_Score":"Science\_Score"]

&#x20;   # 5. Sub\_Grid\_Iloc\_DF (Select first 2 rows and first 3 columns using iloc)

&#x20;   e = df.iloc\[0:2, 0:3]







&#x20;   # Performance score greater than 80

&#x20;   a = df\[df\["Performance\_Score"] > 80.0]

&#x20;   # Tech AND performance score >= 85

&#x20;   b = df\[(df\["Department"] == "Tech") \&

&#x20;          (df\["Performance\_Score"] >= 85.0)]

&#x20;   # Remote OR projects completed >= 10

&#x20;   c = df\[(df\["Is\_Remote"] == True) |

&#x20;          (df\["Projects\_Completed"] >= 10)]

&#x20;   # Department is Tech OR HR

&#x20;   d = df\[(df\["Department"] == "Tech") |

&#x20;          (df\["Department"] == "HR")]

&#x20;   # Non-remote employees

&#x20;   e = df\[df\["Is\_Remote"] == False]









&#x20;   # 1. Mean\_Score\_A (Calculate mean of 'Score\_A')

&#x20;   a = df\["Score\_A"].mean()

&#x20;   # 2. Median\_Score\_B (Calculate median of 'Score\_B')

&#x20;   b = df\["Score\_B"].median()

&#x20;   # 3. Std\_Dev\_Score\_A (Calculate standard deviation of 'Score\_A')

&#x20;   c = df\["Score\_A"].std()

&#x20;   # 4. Total\_Sum\_Score\_B (Calculate sum of 'Score\_B')

&#x20;   d = df\["Score\_B"].sum()

&#x20;   # 5. Summary\_Stats\_DF (Generate describe() DataFrame for numerical columns)

&#x20;   e = df.describe()





\# Sort Math\_Score in ascending order

&#x20;   a = df.sort\_values(by="Math\_Score", ascending=True)

&#x20;   # Sort Science\_Score in descending order

&#x20;   b = df.sort\_values(by="Science\_Score", ascending=False)

&#x20;   # Sort multiple columns

&#x20;   c = df.sort\_values(by=\["Class\_Section", "Math\_Score"],ascending=\[True, False])

&#x20;   # Sort Math\_Score and reset index

&#x20;   d = df.sort\_values(by="Math\_Score", ascending=True).reset\_index(drop=True)

&#x20;   # Sort row index in descending order

&#x20;   e = df.sort\_index(ascending=False)





&#x20;   a = df.shape

&#x20;   b = df.isnull().sum()

&#x20;   c = b.sum()

&#x20;   d = df\["Purchase\_Amount"].mean()

&#x20;   e = df.copy()

&#x20;   e\["Purchase\_Amount"] = e\["Purchase\_Amount"].fillna(d)





&#x20;   a = df.isnull().sum()

&#x20;   b = df.copy()

&#x20;   b\["Cholesterol"] = b\["Cholesterol"].fillna(b\["Cholesterol"].mean())

&#x20;   c = df.copy()

&#x20;   c\["Heart\_Rate"] =  c\["Heart\_Rate"].fillna( c\["Heart\_Rate"].median())

&#x20;   d = df.copy()

&#x20;   d\["BP\_Category"] = d\["BP\_Category"].fillna(d\["BP\_Category"].mode().iloc\[0])

&#x20;   e = df.dropna(subset=\["Age"])

