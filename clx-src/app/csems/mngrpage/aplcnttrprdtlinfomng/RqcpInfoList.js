/************************************************
 * @파일명 : aplcnttrptdtlinfoList.js
 * @프로그램명 :  
 * @작성자 : Park.Seong.Won
 * @작성일자: 2022. 9. 13. 오후 4:41:02
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var userInfo = userInfoMap.getDatas();

var userId = userInfo["USER_ID"]; // 사용자ID
var userNm = userInfo["USER_NM"]; // 사용자명
var userInstNo = userInfo["INST_NO"]; // 사용자기관번호
var untTaskwk = userInfo["UNT_TASKWK"];
//=================================================================================
// [Function]
//================================================================================= 
/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        app.lookup("cmb2").focus();
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================

function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    /*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        
        if (pbSuccess) {
            
            onComBtnSearchClear(e);
            
            doList();
        }
        
    });
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearchClear(e) {
    var comBtnSearch = e.control;
    var cmbBizYr = app.lookup("cmb2");
    
    // 1. 검색조건을 담은 데이터map 초기화
    util.DataMap.reset(app, "dmSearch");
    
    if (!ValueUtil.isNull(cmbBizYr.getItemByValue(moment().year())))
        cmbBizYr.selectItemByValue(moment().year());
    
    // 2. 검색조건 컨트롤 갱신
    util.Control.redraw(app, "grpSearch");
    
    app.lookup("cmb2").focus();
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearchSearch(e) {
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doList();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e) {
    var cmb4 = app.lookup("cmb4");
    
    if (cmb4.getItemCount() == 2)
        cmb4.selectItem(1);
    else if (!cmb4.getItemByValue(cmb4.value))
        cmb4.selectItem(0);
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e) {
    var grdList = app.lookup("grdList");
    var voDmParam = app.lookup("dmParam");
    
    if (userInfo["DTL_INQ_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "상세조회 권한이 없습니다.");
        return;
    }
    
    voDmParam.build(grdList.getSelectedRow().getRowData());
    console.log("zzz", grdList.getSelectedRow().getValue("TRPR_INFO_NO"));
    console.log("aaa", grdList.getSelectedRow().getValue("APLY_RCPT_SN"));
    var detailUrl = "app/csems/mngrpage/aplcnttrprdtlinfomng/pop/ptcptReqstdAplcntPop";
    var datailTitle = "의뢰정보";
    var voInitValue = {
        initValue: grdList.getSelectedRow().getRowData()
    };
    
    util.Dialog.open(app, detailUrl, datailTitle, 1280, 600, function( /*cpr.events.CUIEvent*/ e) {}, voInitValue);
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e) {
    var comPageIndex1 = e.control;
    doList();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange(e) {
    var cmb4 = e.control;
    var cmb2 = app.lookup("cmb2");
    
    cmb2.selectItemByValue(cmb4.getSelectionFirst().row.getValue("BIZ_YR"), false);
}