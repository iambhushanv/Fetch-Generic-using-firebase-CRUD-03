const cl = console.log;

const spinner = document.getElementById('spinner')
const postForm = document.getElementById('postForm');
const titleControl = document.getElementById('title');
const bodyControl = document.getElementById('body');
const userIdControl = document.getElementById('userId');
const addPostBtn = document.getElementById('addPostBtn');
const updatePostBtn = document.getElementById('updatePostBtn');
const postContainer = document.getElementById('postContainer')

const BASE_URL = 'https://crud-post-90855-default-rtdb.firebaseio.com'
const POSTS_URL = `${BASE_URL}/posts.json`;

function snackBar(msg, icon){
    Swal.fire({
        title : msg,
        icon : icon,
        timer : 3000
    })
}

function toggleSpinner (flag){
    if(flag){
        spinner.classList.remove('d-none')
    }else{
        spinner.classList.add('d-none')
    }
}

let postsArr = []

function createPostsCards(arr){
    let result = '';
    for(let i = arr.length-1; i>=0; i--){
        result += `
            <div class="col-md-4 mb-4" id="${arr[i].id}">
                <div class="card h-100">
                    <div class="card-header">
                        <h3>${arr[i].title}</h3>
                    </div>
                    <div class="card-body">
                        <p class="m-0">${arr[i].body}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button onclick="onEdit(this)" class="btn btn-sm btn-outline-primary">Edit</button>
                        <button onclick="onRemove(this)" class="btn btn-sm btn-outline-danger">Remove</button>
                    </div>
                </div>
            </div>
        `
    }
    postContainer.innerHTML = result;
}

function makeApiCall (api_url, method_name, msgBody = null){
    msgBody = msgBody ? JSON.stringify(msgBody) : null
    spinner.classList.remove('d-none')
   return  fetch(api_url, {
        method : method_name,
        body : msgBody,
        headers : {
            auth : 'TOKEN from LS'
        }
    })
    .then(resObj =>{
        return resObj.json()
    .then(res =>{
        if(!resObj.ok){
            let err = res.err ||  resObj.statusText || `Something went wrong` 
            throw new Error(err)  
                }
                return res
            })
     })
     .finally(()=>{
        toggleSpinner()
     })
}

makeApiCall (POSTS_URL, "GET")
.then((data) =>{
    for(const key in data){
        postsArr.push({...data[key], id : key})
    }
    cl(postsArr)
    createPostsCards(postsArr)
})
.catch((err) =>{
    snackBar(err)
})


function onPostSubmit(eve){
    eve.preventDefault()

    let newPost = {
        title : titleControl.value,
        body : bodyControl.value,
        userId : userIdControl.value
    }
    cl(newPost)

    makeApiCall(POSTS_URL, "POST", newPost)
    .then(res =>{
        cl(res)
        postForm.reset()
        let col = document.createElement('div')
        col.className = 'col-md-4 mb-4'
        col.id = res.name 
        col.innerHTML = `
         <div class="card h-100">
                    <div class="card-header">
                        <h3>${newPost.title}</h3>
                    </div>
                    <div class="card-body">
                        <p class="m-0">${newPost.body}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button onclick="onEdit(this)" class="btn btn-sm btn-outline-primary">Edit</button>
                        <button onclick="onRemove(this)" class="btn btn-sm btn-outline-danger">Remove</button>
                    </div>
                </div>`
                postContainer.prepend(col)
     snackBar(`The new post is added successfully !!!`, 'success')
    })
    .catch(err =>{
        snackBar(err)
    })
}

function onEdit(ele){
    let EDIT_ID = ele.closest('.col-md-4').id
    localStorage.setItem('EDIT_ID',EDIT_ID)
    let EDIT_URL = `${BASE_URL}/posts/${EDIT_ID}.json`

    spinner.classList.remove('d-none')
    makeApiCall(EDIT_URL, "GET")
    .then(res =>{
        cl(res)
        titleControl.value = res.title
        bodyControl.value = res.body
        userIdControl.value = res.userId
        addPostBtn.classList.add('d-none')
        updatePostBtn.classList.remove('d-none')
        snackBar(`The post with id ${EDIT_ID} is patched successfully !!!`, 'success')
    })
    .catch(err =>{
        snackBar(err)
    })
}

function onPostUpdate(){
    let UPDATED_OBJ = {
        title : titleControl.value,
        body : bodyControl.value,
        userId : userIdControl.value
    }
    let UPDATE_ID = localStorage.getItem('EDIT_ID')
    let UPDATE_URL = `${BASE_URL}/posts/${UPDATE_ID}.json`

    spinner.classList.remove('d-none')
    makeApiCall(UPDATE_URL, "PATCH", UPDATED_OBJ)
    .then(data =>{
        cl(data)
        postForm.reset()
      let col = document.getElementById(UPDATE_ID)
      col.querySelector('.card-header h3').innerHTML = data.title;
      col.querySelector('.card-body p').innerHTML = data.body
      addPostBtn.classList.remove('d-none')
      updatePostBtn.classList.add('d-none')
      snackBar(`The post with id ${UPDATE_ID}, is updated successfully !!!`, 'success')
    })
    .catch((err)=>{
        snackBar(err)
    })
}

function onRemove(ele){
    let REMOVE_ID = ele.closest('.col-md-4').id
    Swal.fire({
  title: `Do you want to remove the post with id ${REMOVE_ID}?`,
  showCancelButton: true,
  confirmButtonText: "Remove",
}).then((result) => {
  if (result.isConfirmed){
     let REMOVE_URL = `${BASE_URL}/posts/${REMOVE_ID}.json`
      
     spinner.classList.remove('d-none')
     makeApiCall(REMOVE_URL, "DELETE")
     .then(res =>{
        ele.closest('.col-md-4').remove()
        snackBar(`The post with id ${REMOVE_ID}, is removed successfully !!!`, 'success')
     })
     .catch((err)=>{
        snackBar(err)
     })
     
  }
  
});    
}

postForm.addEventListener("submit", onPostSubmit)
updatePostBtn.addEventListener("click", onPostUpdate)