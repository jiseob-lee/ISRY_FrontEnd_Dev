/************************************************
 * @파일명 : cmnImageViewerDemo.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 6. 30. 오후 2:06:39
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 사용자 정의 컨트롤에서 add-file 이벤트 발생 시 호출.
 * 파일 추가 후 발생하는 이벤트입니다.
 */
function onCmnMultifileUpload1AddFile(e){
    var cmnMultifileUpload1 = e.control;
    var vaNewFile = e.files;
    
    if (vaNewFile.length == 0) return false;
    
    // 화면에 미리보기될 이미지 파일을 추가합니다. 전체 파일중 이미지 파일만 뷰어에 등록됩니다. 
    app.lookup("cmnimageviewer").addViewImage(vaNewFile);
}

/*
 * 사용자 정의 컨트롤에서 file-change 이벤트 발생 시 호출.
 * 파일 인풋에서 file-change 이벤트 발생 시 호출.
 */
function onCmnsinglefileupload1FileChange(e){
    var cmnsinglefileupload1 = e.control;
        
    var vaNewFile = cmnsinglefileupload1.getFileList();
    app.lookup("cmnimageviewer").addViewImage(vaNewFile);
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad2(e){
    
    // 업로드된 파일을 이미지 뷰어에 표시할 경우
    app.lookup("cmnMultifileUpload1").getFiles(addViewImage);
        
    app.lookup("cmnsinglefileupload1").getFiles(addViewImage2);
}


/**
 * 업로드된 파일을 이미지 뷰어에 등록합니다.
 */
function addViewImage(){    
    var files = app.lookup("cmnMultifileUpload1").getFileList();
    app.lookup("cmnimageviewer").addViewImage(files)
}

/**
 * 업로드된 파일을 이미지 뷰어에 등록합니다.
 */
function addViewImage2(){    
    var files = app.lookup("cmnsinglefileupload1").getFileList();    
    app.lookup("cmnimageviewer").addViewImage(files)
}
