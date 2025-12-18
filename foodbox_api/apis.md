# List of all the API's available

**Instructions**
*NR:Not Used
*A: Admin 
*C:Candidate
*E:Employer 

---



# List of all the Candaite details API's 

1. **GET**    : http://localhost:4000/candidate_details/showallcandidate   
2. **GET**    : http://localhost:4000/candidate_details/allcandidate  **
3. **GET**    : http://localhost:4000/candidate_details/showcandidatebyid/:candidateId  **(used as candidate_details/showcandidatebyid/${userid})
4. **POST**   : http://localhost:4000/candidate_details/createcandidate  
5. **PUT**    : http://localhost:4000/candidate_details/updatecandidate  
6. **DELETE** : http://localhost:4000/candidate_details/deletecandidate_details/:candidateid  **
7. **POST**   : http://localhost:4000/candidate_details/upload-profile  
8. **GET**    : http://localhost:4000/candidate_details/get-profile-picture/:userId  **
9. **GET**    : http://localhost:4000/candidate_details/byuserid/:userid  
10. **POST**  : http://localhost:4000/candidate_details/upload-cv  
11. **GET**   : http://localhost:4000/candidate_details/download-cv/:filename 

--- 

# List of all the Category API's 

1. **GET** : http://localhost:4000/category/getcategory  
2. **GET** : http://localhost:4000/category/getcategorytop  
3. **GET** : http://localhost:4000/category/getcategorybyid/:categoryid  
4. **PUT** : http://localhost:4000/category/addcategory  
5. **PUT** : http://localhost:4000/category/edit/:id  
6. **DELETE** : http://localhost:4000/category/delete/:id   
7. **GET** : http://localhost:4000/category/get-categories-by-industry/:industry    

--- 

# List of all the Cities API's 

1. **GET** : http://localhost:4000/cities/showallcities
2. **GET** : http://localhost:4000/cities/showcitybyid/:id 
3. **POST** : http://localhost:4000/cities/createcity
4. **PUT** : http://localhost:4000/cities/deletecity/:city_id  
5. **PUT** : http://localhost:4000/cities/updatecity  

--- 

# List of all the Companies API's

1. **POST** : http://localhost:4000/companyDetails/createcompany  
2. **GET** : http://localhost:4000/companyDetails/companylist  
3. **GET** : http://localhost:4000/companyDetails/topcompany  
4. **GET** : http://localhost:4000/companyDetails/bycompanyid/:id   
5. **PUT** : http://localhost:4000/companyDetails/removecompany/:id  
6. **PUT** : http://localhost:4000/companyDetails/updatecompany   

--- 

# List of all the Companies_details API's 

1. **GET** : http://localhost:4000/company_details/showallcompanies  
2. **GET** : http://localhost:4000/company_details/showcompanybyid/:id  
3. **POST** : http://localhost:4000/company_details/createcompany  
4. **PUT** : http://localhost:4000/company_details/deletecompany/:company_id  
5. **PUT** : http://localhost:4000/company_details/updatecompany  
6. **POST** : http://localhost:4000/company_details/upload-profile  **
7. **GET** : http://localhost:4000/company_details/get-profile-picture/:userId  **

--- 

# List of all the Complaints API's 

1. **POST** : http://localhost:4000/complaints/createcomplaint  
2. **GET** : http://localhost:4000/complaints/getcomplaints  
3. **GET** : http://localhost:4000/complaints/getcomplaint/:id **
4. **PUT** : http://localhost:4000/complaints/updatecomplaint/:id  
5. **PUT** : http://localhost:4000/complaints/deletecomplaint/:id  
 

--- 

# List of all the Contact API's 

1. **POST** : http://localhost:4000/contact/createcontact  
2. **GET** : http://localhost:4000/contact/getcontacts  
3. **GET** : http://localhost:4000/contact/getcontact/:id  
4. **PUT** : http://localhost:4000/contact/updatecontact/:id  
5. **DELETE** : http://localhost:4000/contact/deletecontact/:id  
6. **PUT** : http://localhost:4000/contact/toggleisactive/:contactid   

--- 

# List of all the Departments API's 

1. **POST** : http://localhost:4000/department/adddepartment  
2. **GET** : http://localhost:4000/department/get-all-departments  
3. **GET** : http://localhost:4000/department/getdepartment/:id?  
4. **PUT** : http://localhost:4000/department/updatedepartment/:id  
5. **DELETE** : http://localhost:4000/department/delete/:id  

--- 

# List of all the EmployeeDetails API's 

1. **GET** : http://localhost:4000/employee_details/showallemployees  **
2. **POST** : http://localhost:4000/employee_details/createemployee  **
3. **PUT** : http://localhost:4000/employee_details/updateemployee   **

--- 

# List of all the Feedback API's 

1. **POST** : http://localhost:4000/feedback/createFeedback  
2. **GET** : http://localhost:4000/feedback/getFeedbacks  

--- 

# List of all the HR details API's 


1. **GET** : http://localhost:4000/hr_details/showallhr_details  
2. **GET** : http://localhost:4000/hr_details/showallhr_details/:company_id  
3. **POST** : http://localhost:4000/hr_details/createhr  
4. **PUT** : http://localhost:4000/hr_details/updatehr  
5. **GET** : http://localhost:4000/hr_details/showhr/:userid  **
6. **PUT** : http://localhost:4000/hr_details/deletehr/:hrid  
7. **GET** : http://localhost:4000/hr_details/searchhr/:hrid  **
8. **GET** : http://localhost:4000/hr_details/gethr/:id  

--- 

# List of all the Industries API's 

1. **POST** : http://localhost:4000/industries/add-industry  
2. **GET** : http://localhost:4000/industries/get-all-industries  
3. **GET** : http://localhost:4000/industries/get-industry/:id?  
4. **PUT** : http://localhost:4000/industries/update-industry/:id  
5. **DELETE** : http://localhost:4000/industries/delete-industry/:id  

--- 

# List of all the Interviews API's 

1. **GET** : http://localhost:4000/interviews/schedule  
2. **GET** : http://localhost:4000/interviews/accept/:interviewId  **
3. **GET** : http://localhost:4000/interviews/reject/:interviewId  **

--- 

# List of all the  job application API's

1. **GET** : http://localhost:4000/job_application/job_applications  **
2. **GET** : http://localhost:4000/job_application/byapplication/:application_no  **
3. **GET** : http://localhost:4000/job_application/byuserid/:userid  
4. **GET** : http://localhost:4000/job_application/byjob_id/:job_id  **
5. **POST** : http://localhost:4000/job_application/createapplication/:job_id/:userid  
6. **PUT** : http://localhost:4000/job_application/removeapplication/:application_no  **
7. **GET** : http://localhost:4000/job_application/applied-jobs/:userId  
8. **GET** : http://localhost:4000/job_application/appliedjobscount/:userid  
9. **POST** : http://localhost:4000/job_application/select-candidate  
10. **GET** : http://localhost:4000/job_application/recent_job_application/byuserid/:userId  
11. **GET** : http://localhost:4000/job_application/recent-applications/:company_id  

--- 

# List of all the  job details API's

1. **GET** : http://localhost:4000/job_details/showalljob_details  
2. **GET** : http://localhost:4000/job_details/job_detailsbyid/:jobid  
3. **POST** : http://localhost:4000/job_details/createjob_details  
4. **PUT** : http://localhost:4000/job_details/deletecompany/:company_id  
5. **PUT** : http://localhost:4000/job_details/updatejob_details  
6. **GET** : http://localhost:4000/job_details/detaileddescription/:job_id  
7. **PUT** : http://localhost:4000/job_details/deletewholejob_details/:jobid    

--- 

# List of all the  JobWishlist API's 

1. **GET** : http://localhost:4000/job_wishlist/showallwishlistjobs    :*A
2. **GET** : http://localhost:4000/job_wishlist/getwishlistbyuserid/:userid  :*CE
3. **GET** : http://localhost:4000/job_wishlist/showjobbyid/:job_wish_srno  :*CE
4. **POST** : http://localhost:4000/job_wishlist/createjobwishlist          :CE
5. **PUT** : http://localhost:4000/job_wishlist/deletejob/:job_wish_srno  *CE 
6. **PUT** : http://localhost:4000/job_wishlist/updatejob                 *A
7. **GET** : http://localhost:4000/job_wishlist/savedjobs/:userid                   :*CE
8. **GET** : http://localhost:4000/job_wishlist/removefromwishlist/:job_id/:userid  :*CE 

--- 

# List of all the  Jobs API's 

1. **GET** : http://localhost:4000/jobs/showalljobs  
2. **GET** : http://localhost:4000/jobs/getalljobs  
3. **GET** : http://localhost:4000/jobs/search-jobs  
4. **GET** : http://localhost:4000/jobs/showjobbyid/:jobId  
5. **POST** : http://localhost:4000/jobs/createjob  
6. **PUT** : http://localhost:4000/jobs/deletejob/:jobid  
7. **PUT** : http://localhost:4000/jobs/updatejob  
8. **PUT** : http://localhost:4000/jobs/activatejob/:job_id  
9. **PUT** : http://localhost:4000/jobs/deactivatejob/:job_id  
10. **GET** : http://localhost:4000/jobs/recentjobs  
11. **GET** : http://localhost:4000/jobs/get-jobs-by-company  
12. **POST** : http://localhost:4000/jobs/post-job  
13. **PUT** : http://localhost:4000/jobs/update-job/:job_id  
14. **GET** : http://localhost:4000/jobs/jobscount/:company_id  
15. **GET** : http://localhost:4000/jobs/showjobbycompanyid/:companyId  
16. **GET** : http://localhost:4000/jobs/job/:job_id/candidates  
17. **GET** : http://localhost:4000/jobs/job/:job_id/selected-candidates  
18. **GET** : http://localhost:4000/jobs/getpostjobs  **

--- 

# List of all the  notice API's 

1. **GET** : http://localhost:4000/notice/allnotice  
2. **GET** : http://localhost:4000/notice/noticebyid/:id  
3. **GET** : http://localhost:4000/notice/noticebyaudience/:userid  **
4. **POST** : http://localhost:4000/notice/createnotice  
5. **PUT** : http://localhost:4000/notice/updatenotice/:id  
6. **PUT** : http://localhost:4000/notice/deletenotice/:notice_id  

--- 

# List of all the  ourteam API's 

1. **GET** : http://localhost:4000/ourteam/allourteam  
2. **GET** : http://localhost:4000/ourteam/ourteambyid/:id  :***
3. **POST** : http://localhost:4000/ourteam/addteammate    :***
4. **PUT** : http://localhost:4000/ourteam/removeteammate/:id    :*** 
5. **PUT** : http://localhost:4000/ourteam/updateteammate/:id      :***

--- 

# List of all the  resume API's 

1. **POST** : http://localhost:4000/resume/createresume  
2. **PUT** : http://localhost:4000/resume/updateresume  
3. **GET** : http://localhost:4000/resume/getresumebyuser/:userid  
4. **PUT** : http://localhost:4000/resume/delete-resume  

--- 

# List of all the  settings API's 

1. **GET** : http://localhost:4000/settings/allsettings  *A
2. **GET** : http://localhost:4000/settings/searchsetting/:settingId  *A
3. **POST** : http://localhost:4000/settings/addsetting  *A
4. **PUT** : http://localhost:4000/settings/updatesetting  *A
5. **DELETE** : http://localhost:4000/settings/removesetting/:settingId  *A
6. **PUT** : http://localhost:4000/settings/activatesetting/:settingId  *A
7. **PUT** : http://localhost:4000/settings/deactivatesetting/:settingId  *A

--- 

# List of all the  skills API's 

1. **GET** : http://localhost:4000/skills/showallskills   :*AEC
2. **GET** : http://localhost:4000/skills/showskillbyid/:id  :*A
3. **POST** : http://localhost:4000/skills/createskill   :*A
4. **PUT** : http://localhost:4000/skills/deleteskill/:skillid   :*A
5. **PUT** : http://localhost:4000/skills/updateskill      :*A

--- 

# List of all the  testimonials API's

1. **GET** : http://localhost:4000/testimonials/showtestimonials  --------:*NR
2. **GET** : http://localhost:4000/testimonials/showtestimonial/:id   :*A
3. **POST** : http://localhost:4000/testimonials/add                  :*A
4. **PUT** : http://localhost:4000/testimonials/update/:testimonial_Id :*A  
5. **PUT** : http://localhost:4000/testimonials/delete/:testimonial_Id  :*A 

--- 

# List of all the Users API's

1.**GET** : http://localhost:4000/users/allusers             :*E
2.**GET** : http://localhost:4000/users/details/id           :*CE
3.**GET** :http://localhost:4000/users/searchuser/:userId    :*ACE
4.**POST** :http://localhost:4000/users/forget-password      :*NR
5.**POST** :http://localhost:4000/users/searchuser/:userId   :*C
6.**POST** :http://localhost:4000/users/add-employer         :*NR
7.**DELETE** :http://localhost:4000/users/deleteUser         :*NR
8.**GET** :http://localhost:4000/users/searchuserbyuseridmobile:*A
9.**PUT** :http://localhost:4000/users/updateusers            :*A
10.**PUT** :http://localhost:4000/users/updateuserphone        :*CE
11.**PUT** : http://localhost:4000/users/updateuseremail        :*CE
12.**PUT** : http://localhost:4000/users/updateuserpassword     :*CE
13.**PUT** : http://localhost:4000/users/activateuser/:id       :*C
14.**POST** :  http://localhost:4000/users/adduser               :*NR
15.**PUT** :  http://localhost:4000/users/deactivateuser/:userid :*C
16.**DELETE** :  http://localhost:4000/users/removeuser/:userid  :*C
17.**GET** :  http://localhost:4000/users/finduser?id=id001      :*C







<!--  How to Implement for JS   -->

  const headers = {
    'x-access-token': localStorage.getItem('jwttoken') || '',
  };

 const response = await axios.get(url,{headers});

  <!-- How to Implement for TS   -->
  import axios, { AxiosRequestHeaders } from "axios";

  const headers: AxiosRequestHeaders = {
    'x-access-token': localStorage.getItem('jwttoken') || '',
  };

   const response = await axios.get(url,{headers});