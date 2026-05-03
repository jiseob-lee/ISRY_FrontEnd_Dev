/************************************************
 * @파일명 : bbsContentDetail.js
 * @프로그램명 :  
 * @작성자 : Song.Young.Il
 * @작성일자: 2022. 4. 25. 오후 3:01:43
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인: KIM MYEONGHEE
 * - 디자인 : lee.sangtek 2022-06-07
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

/**
 * 목록화면에서 전달받은 정보구성
 ** @param {"CREATE" | "READ"} psType 게시글 상세 조회 타입
 * @param {any} poData 데이터
 */
function setDtlData(psType, poData) {
    var voDsBrdDtlList = app.lookup("dsBoardList");
    var voDmDtlParma = app.lookup("dmDtlParam");
    
    if (!poData) return;
    
    voDmDtlParma.build(poData);
    
    if (psType == "CREATE") {
        voDsBrdDtlList.clear();
        voDsBrdDtlList.insertRowData(0, true, poData);
        
    } else if (psType == "READ") {
        
        doDtlList();
    }
    
}
exports.setDtlData = setDtlData;

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDtlList(psStatus) {
    
    console.log("dtl::"+util.DataMap.getValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO"));
    
    //조회 서브미션 호출
    util.Submit.send(app, "subDtlList", function(pbSuccess) {
        if (pbSuccess) {
            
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


/**
 * CRUD 권한에 따른 화면 구성
 ** @param {"CREATE" | "READ" | "UPDATE"} psType 게시글 상세 조회 타입
 */
function setDtlCrud(psType) {
    
    if (psType == "READ") {
        
        var dsBoardList = app.lookup("dsBoardList");
        var vaAprvSttsVal = dsBoardList.getValue(0, "APRV_STTS_SE_CD");
        
        if (vaAprvSttsVal == '0') {
            util.Control.setReadOnly(app, false, ["rdbAprvYn", "txaBbscttDtlCn"]);
            util.Control.setEnable(app, true, "btn1");
        } else {
            util.Control.setReadOnly(app, true, ["rdbAprvYn", "txaBbscttDtlCn"]);
            util.Control.setEnable(app, false, "btn1");
        }

        
    } else {
        
    }
    
    util.Control.redraw(app, "grpBoardDtl");
}

/*
 * "상태변경" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    var dsBoardList = app.lookup("dsBoardList");
    var vcResultGuideTxa = app.lookup("txaBbscttDtlCn");
    
    var preAprvSttsVal = dsBoardList.getOriginalValue(0, "APRV_STTS_SE_CD");
    var currAprvSttsVal = dsBoardList.getValue(0, "APRV_STTS_SE_CD");
    
    var resultGuideCn = dsBoardList.getValue(0, "RETE_CN");
    
    if(currAprvSttsVal == preAprvSttsVal){
        
        util.Msg.alert(app, "변경된 내역이 없습니다. 상태값을 변경해주세요.");
        
    } else {
        
        if (resultGuideCn.trim() != null && resultGuideCn.trim()) {
            doSave();
        } else {
            util.Msg.alert(app, "결과안내를 작성해주세요.", null, function() {
                vcResultGuideTxa.putValue("");
                vcResultGuideTxa.focus();
            });
        }
        
    }
}

/**
 * 데이터 저장 서브미션 호출
 * @param psStatus - 요청 상태
 */
function doSave(psStatus) {
    // 저장 서브미션 호출
    util.Submit.send(app, "subDtlSave", function(pbSuccess) {
        if (pbSuccess) {          
            // 저장시 재조회를 위한 게시글 시퀀스값 저장            
//            var vnBbsENo = app.lookup("subDtlSave").getMetadata("BBSCTT_ESNTAL_NO");
//            util.DataMap.setValue(app, "dmDtlParam", "BBSCTT_ESNTAL_NO", vnBbsENo);
            
            doDtlList("save");

        }
    });
}

/*
 * "닫기" 버튼(btn9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn9Click(e){
    var btn9 = e.control;
    
    var hostApp = app.getHostAppInstance();
    
    if (hostApp.hasAppMethod("selectMdiItem")) {
        hostApp.callAppMethod("selectMdiItem", 1);       
    }
}

/*
 * "메일발송" 버튼(btn18)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn18Click(e){
    var btn18 = e.control;
    
    console.log("onBtn18Click....");
    util.Dialog.open(app, "app/itgcms/syscmmn/email/EmailSend", "이메일 발송" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
    });  
}
