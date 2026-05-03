/************************************************
 * @파일명 : ofwkUpcsdClng_reg.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 10. 오후 4:11:40
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-10
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            var dsList = app.lookup('dsList');
            var vcGrp3Layout = app.lookup("grp3").getLayout();
            
            app.lookup('optApl').value = app.lookup('dsList').getValue(0, "CNSLTNT_NM")+" ("+app.lookup('dsList').getValue(0, "CNSLTNT_ID")+")";
//            	dsList.getRowData(0).CNSLTNT_NM
//            	+	" ("+dsList.getRowData(0).CNSLTNT_ID+")";
            app.lookup('dti1').value = moment().format('YYYYMMDD');
            
            // 등록된 첨부파일 데이터 가져오기
            app.lookup('cmnsinglefileupload2').getFiles();
            
            // 누락 사유 바인딩된 VALUE값 확인
            var vcLvffcCn = app.lookup("dsList").getValue(0, "LVFFC_CS_CN");
            console.log(vcLvffcCn);
            if(vcLvffcCn == null || vcLvffcCn == "" || vcLvffcCn == undefined) {
                console.log("나는 null이다");
                console.log(app.lookup("cmnAutoHeightTextarea2").focused);
            } else {
                console.log("나는 값이 있다.");
            }
            
            // 첨부파일 여부에 따른 visible 처리
            var vcAtfino = app.lookup("dsList").getValue(0, "ATFINO");
            console.log(vcAtfino);
            if(vcAtfino != null && vcAtfino != undefined && vcAtfino != "") {
                console.log("null 아니다");
                vcGrp3Layout.setRowVisible(0, false);
                vcGrp3Layout.setRowVisible(1, true);
                vcGrp3Layout.setRowVisible(2, true);    
            } else {
                console.log("null");
            }
            app.lookup('grpData').redraw();
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
	var dsList = app.lookup("dsList");
    var pData = dsList.getRowDataRanged(0)[0]; 
    dsList.build(pData);
    dsList.insertRowData(0, true, pData);
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            //doList("save");
            app.close({type : "btnClose"});
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){
    
    /*
     * TODO 전달받은 initValue를 처리합니다.
     * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
     */
    var voInitValue = app.getHostProperty("initValue");
    var dmSearch = app.lookup("dmSearch"); 
    
    if(voInitValue.selectedRowData){
        
        var selectedRowData = voInitValue.selectedRowData;
        var vcGrp1Layout = app.lookup("grp1").getLayout();
        var vcGrp3Layout = app.lookup("grp3").getLayout();
        
        dmSearch.setValue('USER_ID',selectedRowData.CNSLTNT_ID);
        dmSearch.setValue('UNOF_YMD',selectedRowData.UNOF_YMD);
        
        // 등록 여부에 따른 ReadOnly / Visible 처리
        if(selectedRowData.REG_YN == 'Y'){
            util.Control.setReadOnly(app, true, "grpData");
            util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        } else {
            util.Control.setVisible(app, false, ["btnRestore", "btnUpdate"]);
            vcGrp3Layout.setRowVisible(0, false);
            vcGrp3Layout.setRowVisible(1, true);
            vcGrp3Layout.setRowVisible(2, true);
            util.Control.setFocus(app, "cmnAutoHeightTextarea2");
        }
        
        // 승인여부가 '반려'인 경우에 따른 수정사유 Visible 처리
        if(selectedRowData.APRV_STTS_SE_NM == '수정요청') {
            vcGrp1Layout.setRowVisible(0, false);
            vcGrp1Layout.setRowVisible(1, true);
        } else {
            
        }
        
    }
    doList();
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    var vcCtrlId = app.lookup("cmnAutoHeightTextarea2");
    var vcLvffcCn = vcCtrlId.value;
    console.log(vcLvffcCn);
    
    var vcFileUpload = app.lookup("cmnsinglefileupload2");
    var _fileModified = vcFileUpload.isFileModified();
    
    var vaFileList = vcFileUpload.getFileList();
    console.log("vaFileList :", vaFileList);
    
    var vcAtfino = app.lookup("dsList").getValue(0, "ATFINO");
    
    // 수정모드 일때, 증빙자료 첨부 삭제시 처리
    if (!ValueUtil.isNull(vcAtfino) && vaFileList.length == 0) {
        _fileModified = true;
        app.lookup("dsList").setValue(0, "ATFINO", "");
        app.lookup("dsList").setValue(0, "fileDelYn", "Y");
    } else {
        _fileModified = vcFileUpload.isFileModified();
        app.lookup("dsList").setValue(0, "fileDelYn", "N");
    }
    
    var _isModified = app.lookup("dsList").isModified();
    
    if (_isModified) {
        if(vcLvffcCn != null && vcLvffcCn != "" && vcLvffcCn != undefined) {
            util.Msg.confirm(app,  "저장하시겠습니까 ?", null, function() {
                //var vcFile = app.lookup('cmnsinglefileupload2');
                if(_fileModified){
                    vcFileUpload.send(function(){
                        doSave();
                    });
                }else{
                    doSave();
                }
            });
        } else {
            util.Msg.alert(app, "[" + vcCtrlId["fieldLabel"] + "] 을 입력하지 않았습니다.", null, function(){
                vcCtrlId.focus();
            }, "항목 미입력");
        }        
    } else {
        util.Msg.alert(app, "변경된 내역이 없습니다.", null, function(){
            
        }, "알림");
    }

}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    var _isModified = app.lookup("dsList").isModified();
    console.log(_isModified);
    
    if(_isModified) {
        util.Msg.confirm(app, "변경된 내용이 있습니다. 취소하시겠습니까 ?", null, function(){
            util.Control.setReadOnly(app, true, "grpData");
            util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
            util.Control.setVisible(app, true, ["btnUpdate"]);
            
            app.lookup("dsList").revert();
        }, null, "알림");
    } else {
        util.Control.setReadOnly(app, true, "grpData");
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        util.Control.setVisible(app, true, ["btnUpdate"]);
    }
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e){
    var btnUpdate = e.control;
    var vcGrp3Layout = app.lookup("grp3").getLayout();
    var vcAtfino = app.lookup("dsList").getValue(0, "ATFINO");
    
    if(!(vcAtfino != null && vcAtfino != "")) {
        vcGrp3Layout.setRowVisible(0, false);
        vcGrp3Layout.setRowVisible(1, true);
        vcGrp3Layout.setRowVisible(2, true);        
    }
    
    util.Control.setReadOnly(app, false, "grpData");
    util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
    util.Control.setVisible(app, false, ["btnUpdate"]);
    util.Control.setFocus(app, "cmnAutoHeightTextarea2");
    
    app.lookup("dsList").commit();
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    
    app.close({type : "btnClose"});
}

/*
 * 파일업로드 컨트롤에서 file-clear 이벤트 발생 시 호출.
 * 파일 인풋에서 clear 이벤트 발생 시 호출.
 */
function onCmnsinglefileupload2FileClear(e){
    var vcFileUpload = e.control;
    
    console.log("### 파일 선택 삭제!");
    
    // 파일 목록 조회
    var vaFileList = vcFileUpload.getFileList();
    console.log(vaFileList);
}

/*
 * 파일업로드 컨트롤에서 before-file-change 이벤트 발생 시 호출.
 * 파일 인풋에서 before-file-change 이벤트 발생 시 호출.
 */
function onCmnsinglefileupload2BeforeFileChange(e){
    var vcFileUpload = e.control;
    
    var vaFileNewNm = e.newValue.split(".");
    var vsFileExtn = vaFileNewNm[vaFileNewNm.length - 1];
    
    // 증빙자료 첨부 파일 확장자 유효성 체크
    // TODO: 증빙자료 첨부 파일 확장자 정의필요!
    if (!ValueUtil.isNull(vsFileExtn)) {
        var vsUcFileExtn = vsFileExtn.toUpperCase();
        /*if (vsUcFileExtn != "JPG" && vsUcFileExtn != "PNG" && vsUcFileExtn != "JPEG") {
            util.Msg.alert(app, "문서 또는 이미지 파일만 등록 가능합니다.");
            e.preventDefault();
        }*/
    }
}

/*
 * 파일업로드 컨트롤에서 file-change 이벤트 발생 시 호출.
 * 파일 인풋에서 file-change 이벤트 발생 시 호출.
 */
function onCmnsinglefileupload2FileChange(e){
    var vcFileUpload = e.control;
    
    // 파일 목록 조회
    var vaFileList = vcFileUpload.getFileList();
    
    if(vaFileList.length == 0) return false;
}
