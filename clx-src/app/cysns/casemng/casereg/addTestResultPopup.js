/************************************************
 * @파일명 : addTestResultPopup.js
 * @프로그램명 :  
 * @작성자 : Lee.Seung.Yeon
 * @작성일자: 2022. 10. 14. 오전 10:01:56
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//날짜설정
var vsFormat = app.getAppProperty("format");
var vdTodayDate = moment().format(vsFormat); // 오늘일자
var vsToday = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)

var vsAtfino = null;
var vsPrcsSe = null;

var mbIsClose = false;
//=================================================================================
// [Function]
//=================================================================================

/**
 * 팝업 조건에 따라 CRUD 적용
 * @param String psType
 */
function setCrud(psType){
    
    if(psType == "READ"){
        util.Control.setReadOnly(app, true, "grpData");
        util.Control.setVisible(app, true,  ["btnRevise"]);  //수정
        util.Control.setVisible(app, false, ["btnSave"]);    //저장            
    } else if(psType == "UPDATE") {
        util.Control.setReadOnly(app, false, "grpData");     // 
        util.Control.setVisible(app, false, ["btnRevise"]); //수정
        util.Control.setVisible(app, true, ["btnSave"]);     //저장            
    } else {
        util.Control.setReadOnly(app, true, "grpData");
        util.Control.setVisible(app, true,  ["btnRevise"]);  //수정
        util.Control.setVisible(app, false, ["btnSave"]);    //저장            
    }
    
}


//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var voInitValue = app.getHostProperty("initValue");
    
    if (voInitValue) {
        vsAtfino = voInitValue.ATFINO; //파일첨부번호
        
        util.DataMap.clear(app, "dmParam");
        util.DataMap.setValue(app, "dmParam", "ATFINO", vsAtfino);
        
        if (!ValueUtil.isNull(vsAtfino)) {
            // 파일 조회 후 이미지 로드
            app.lookup("cmnsinglefileupload").getFiles();
            
            setCrud("READ");
            
            util.Control.setReadOnly(app, true, "grpData");
            util.Control.setVisible(app, true,  ["btnRevise"]);  //수정
            util.Control.setVisible(app, false, ["btnSave"]);    //저장            
        } else {
            setCrud("UPDATE");
        }
        
    }
    
    util.Control.redraw(app, "grpData");
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    
    var btnSave = e.control;
    
    if (!app.lookup("cmnsinglefileupload").isFileModified()) {
        util.Msg.alert(app, "변경사항이 없습니다.");
        return false;
    }
    
    
    var vcFileUpload = app.lookup("cmnsinglefileupload"); // 첨부파일
    vcFileUpload.send(function() {
        util.Msg.notify(app, "INF-M000", "파일이 정상적으로 업로드되었습니다.");
        
        setCrud("READ");
        
    });
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e) {
    
    // before-unload 이벤트에서 추가 처리함
    app.close();
}

/*
 * 루트 컨테이너에서 before-unload 이벤트 발생 시 호출.
 * 앱이 언로드되기 전에 발생하는 이벤트 입니다. 취소할 수 있습니다.
 */
function onBodyBeforeUnload4(e){

    var voInitValue = app.getHostProperty("initValue");
    
    if (app.lookup("cmnsinglefileupload").isFileModified()) {
        if (mbIsClose) {
            return;
        } else {
            e.preventDefault();
            util.Msg.confirm(app, "변경사항이 있습니다.\n저장하지 않고 닫으시겠습니까?", null, function() {
                mbIsClose = true;
                app.close({
                    atfino: app.lookup("dmParam").getValue("ATFINO")
                });
            });
        }
    } else {
        app.close({
            atfino: app.lookup("dmParam").getValue("ATFINO")
        });
    }
    
}

/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReviseClick(e){
    var btnRevise = e.control;
    
    setCrud("UPDATE");
}
