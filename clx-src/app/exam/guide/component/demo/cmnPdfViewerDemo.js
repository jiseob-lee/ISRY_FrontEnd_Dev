/************************************************
 * @파일명 : comExcelUpDownload.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 3. 24. 오후 2:06:39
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
 * "데이터 삽입" 버튼(btnAdd)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAddClick(e) {
    var btnAdd = e.control;
    var vcFileupload = app.lookup("cmnMultifileUpload1");
    
    var vaFileList = vcFileupload.getFileList();
    
    if(vaFileList.length == 0) return;
    
    // 샘플은 첫번째 파일로 가정
    var file = vaFileList[0];
    if (file.type == "pdf") {
        var vnAttcSeq = file.getProperty("mngSn");
        var vaFileInfo = vcFileupload.getAllFileDataInfo();
        
        var vaTargetFileInfo = vaFileInfo.filter(function(each) {
            if (each["MNG_SN"] == vnAttcSeq) {
                return each;
            }
        });
        
        var voRowData = vaTargetFileInfo[0];
        
        /**@type String*/
        var vsFilePath = voRowData["STRG_COURS_NM"]; //파일경로 
        var vsFileNm = voRowData["STRG_FILE_NM"]; //파일명
        
        // 톰캣 서버에서 설정한 path 경로에 따라 변경되야함        
        vsFilePath = vsFilePath.replace("C:/development/fileupload", "/filepath");
        var strFilePath = vsFilePath + vsFileNm;
        
        app.lookup("cmnpdfviewer1").setPdfFile(strFilePath);
    }
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e) {
    // 임시 파일을 가져옵니다.
    app.lookup("cmnMultifileUpload1").getFiles();
}
