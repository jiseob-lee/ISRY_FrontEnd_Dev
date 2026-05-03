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
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad2(e){
    
    var cmnsinglefileview1 = app.lookup("cmnsinglefileupload1");
    cmnsinglefileview1.atfino = "23";   
    cmnsinglefileview1.getFiles();
    
    var cmnsinglefileview2 = app.lookup("cmnsinglefileupload2");
    cmnsinglefileview2.atfino = "23";   
    cmnsinglefileview2.getFiles();
    
    var cmnsinglefileview3 = app.lookup("cmnsinglefileupload3");
    cmnsinglefileview3.atfino = "23";   
    cmnsinglefileview3.getFiles();
}

