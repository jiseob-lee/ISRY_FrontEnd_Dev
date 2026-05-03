/************************************************
 * @파일명 : DocFileCabinetDetail.js
 * @프로그램명 :  
 * @작성자 : TaesooSong
 * @작성일자: 2022. 5. 20. 오전 9:38:33
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : Kim.Myeong.Hee 2022-7-28
 ************************************************/
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();


function setDtlData(psType, poData) {
    var voDsList = app.lookup("dsList");
    var voDmDtlParam = app.lookup("dmDtlParam");
    
    if (!poData) return;
    
    voDmDtlParam.build(poData);
    
    util.Submit.send(app, "subOnload", function(pbSuccess){
        app.lookup("grpDetail").redraw();        
    });
    
    if (psType == "READ") {
        doDtlList();
    }
    
    setDtlCrud(psType);
}
exports.setDtlData = setDtlData;

/**
 * CRUD 권한에 따른 화면 구성
 ** @param {"CREATE" | "READ" | "UPDATE"} psType 게시글 상세 조회 타입
 */
function setDtlCrud(psType) {
    var vcGrpCont = app.lookup("grpCont");
    var dmDtl = app.lookup("dmDtlParam");
    if (psType == "READ") {
        
        util.Control.setReadOnly(app, true, "grpBoardDtl");
        
        // editor 숨김처리 및 html 스니펫 출력
        vcGrpCont.getLayout().setRowVisible(0, true);
        vcGrpCont.getLayout().setRowVisible(1, false);
        
        app.lookup("grpBoardDtl").getLayout().setRowVisible(0, true);
        app.lookup("grpBoardDtl").getLayout().setRowVisible(1, true);
        
        util.Control.setVisible(app, false, ["btnRestore", "btnSave"]);
        util.Control.setVisible(app, false, ["btnUpdate"]);
        var iobxCd = dmDtl.getValue("IOBX_SE_CD");
        if (iobxCd != "O") {
            app.lookup("grpBoardDtl").getLayout().setRowVisible(2, false);
            app.lookup("grpBoardDtl").getLayout().setRowVisible(3, false);
            app.lookup("grpBoardDtl").getLayout().setRowVisible(6, false);
            app.lookup("grpBoardDtl").getLayout().setRowVisible(7, false);
            app.lookup("grpBoardDtl").getLayout().setRowVisible(8, false);
            app.lookup("grpBoardDtl").getLayout().setRowVisible(9, false);
        } else {
            app.lookup("grpBoardDtl").getLayout().setRowVisible(2, true);
            app.lookup("grpBoardDtl").getLayout().setRowVisible(3, true);
            app.lookup("grpBoardDtl").getLayout().setRowVisible(6, true);
            app.lookup("grpBoardDtl").getLayout().setRowVisible(7, true);
            app.lookup("grpBoardDtl").getLayout().setRowVisible(8, true);
            app.lookup("grpBoardDtl").getLayout().setRowVisible(9, true);
        }
        
        
    }
    
}

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDtlList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subDtlList", function(pbSuccess) {
        if (pbSuccess) {
            // TODO 권한 처리 필요     
            app.lookup("grpBoardDtl").redraw();
            var cmnMultifileupload = app.lookup("cmnMultifileupload");
            
            var atfIno = util.DataSet.getValue(app, "dsList", 0, "ATFINO");
            
            if (atfIno != "") {
                cmnMultifileupload.setAppProperty("atfino", atfIno);
                cmnMultifileupload.setAppProperty("atcmflClNm", "0");
                cmnMultifileupload.callAppMethod("getFiles");
            } else {
                cmnMultifileupload.setAppProperty("atfino", "");
                cmnMultifileupload.setAppProperty("atcmflClNm", "0");
                cmnMultifileupload.callAppMethod("getFiles");
            }
            
            setDtlCrud("READ");
            
            if (psStatus) {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
        
    });
};

/*
 * "목록" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick(e){
    var btnList = e.control;
    
    var hostApp = app.getHostAppInstance();
    
    // app.lookup("dmSave").clear();
    util.Control.redraw(app, "grpData");
    if (hostApp.hasAppMethod("selectMdiItem")) {
        hostApp.callAppMethod("selectMdiItem", 1);
    }
    
}

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
    
    util.Msg.confirm(app, "CRM-M002", null, function() {
        util.Submit.send(app, "subDelete", function(pbSuccess) {
            if (pbSuccess) {
                console.log("여기로 들어왔다요");
                var hostApp = app.getHostAppInstance();
    
                // app.lookup("dmSave").clear();
                util.Control.redraw(app, "grpData");
                if (hostApp.hasAppMethod("selectMdiItem")) {
                    hostApp.callAppMethod("selectMdiItem", 1);
                }
            }
        });
    });
    // util.Msg.notify(app, "INF-M002");    
    
}
