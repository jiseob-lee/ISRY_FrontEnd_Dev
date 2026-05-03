/************************************************
 * @파일명 : ProbleRepoList.js
 * @프로그램명 :  
 * @작성자 : Park.Seong.Won
 * @작성일자: 2022. 9. 13. 오후 7:34:44
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var vsInitValue = null;

/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var userInfo = userInfoMap.getDatas();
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

/**
 * MDI 탭 아이템을 선택합니다.
 * @param {Number} pnItemId 아이템 ID
 */
function selectMdiItem(pnItemId, pbIsSave) {
    var grpFltBtns = app.lookup("grpFltBtns");
    
    switch (pnItemId) {
        case 1:
            grpFltBtns.visible = true;
            if (pbIsSave)
                doList("save");
            break;
        case 2:
            grpFltBtns.visible = false;
            break;
    }
    util.Tab.setSelectedTabItemById(app, "mdi1", pnItemId);
}
exports.selectMdiItem = selectMdiItem;

/**
 * 게시글 상세 화면 데이터 전달 및 화면 구성정보 전달
 ** @param {"CREATE" | "READ"} psType 게시글 상세 조회 타입
 */
function setDtlType(psType) {
    var Embapp = app.lookup("embapp1");
    var grdList = app.lookup("grd1");
    var voDmDtlParam = app.lookup("dmDtlParam");
    
    // 상세조회 파라미터 초기화
    voDmDtlParam.clear();
    
    if (psType == "CREATE") {
        // 신규등록화면
        //selectMdiItem(1);
    } else if (psType == "READ") {
        // 상세조회
        voDmDtlParam.build(grdList.getSelectedRow().getRowData());
    }
    
    Embapp.ready(function() {
        var voDtlEmbapp = Embapp.getEmbeddedAppInstance();
        
        if (voDtlEmbapp.hasAppMethod("setDtlData"))
            voDtlEmbapp.callAppMethod("setDtlData", psType, voDmDtlParam.getDatas());
    });
    
    // 상세 탭으로 이동
    selectMdiItem(2);
}
//=================================================================================
// [Control Event Function]
//=================================================================================

function onBodyLoad( /* cpr.events.CEvent */ e) {
    vsInitValue = app.getAppProperty("initValue");
    
    /*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD");
            var dsAltmntGroup = app.lookup("dsAltmntGroupSclasSeCd");
            var dsSrvcExcn = app.lookup("dsSrvcExcnBizCmb");
            
            if (untTaskwkSeCd == "U07")
                dsAltmntGroup.setFilter("UP_CMMNS_CD_VALUE == '" + dsSrvcExcn.getValue(0, "ALTMNT_GROUP_LCLAS_SE_CD") + "'");
            
            // 초기화
            onComBtnSearchClear();
            
            // 조회 버튼 클릭                       
            doList();
            
        }
    });
}

/*
 * "등록" 버튼(selectAdminBtn)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSelectAdminBtnClick2( /* cpr.events.CEvent */ e) {
    
    if (userInfo["REG_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "등록 권한이 없습니다.");
        return;
    }
    
    setDtlType("CREATE");
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrd1RowDblclick2(e) {
    
    if (userInfo["DTL_INQ_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "상세조회 권한이 없습니다.");
        return;
    }
    
    setDtlType("READ");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearchSearch2( /* cpr.events.CEvent */ e) {
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doList();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 * 사업연도
 */
function onCmb2SelectionChange4( /* cpr.events.CEvent */ e) {
    
    var voSrvcExcnBizNo = app.lookup("cmb4");
    
    if (voSrvcExcnBizNo.getItemCount() == 2)
        voSrvcExcnBizNo.selectItem(1);
    else if (!voSrvcExcnBizNo.getItemByValue(voSrvcExcnBizNo.value))
        voSrvcExcnBizNo.selectItem(0);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange2( /* cpr.events.CEvent */ e) {
    var cmb4 = e.control;
    var voBizYr = app.lookup("cmb2");
    var voAltmntGroup = app.lookup("cmb1");
    
    if (voAltmntGroup.getItemCount() == 2)
        voAltmntGroup.selectItem(1);
    else if (!voAltmntGroup.getItemByValue(voAltmntGroup.value))
        voAltmntGroup.selectItem(0);
    
    voBizYr.selectItemByValue(cmb4.getSelectionFirst().row.getValue("BIZ_YR"), false);
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearchClear( /* cpr.events.CEvent */ e) {
    
    var cmbBizYr = app.lookup("cmb2");
    
    // 1. 검색조건을 담은 데이터map 초기화
    util.DataMap.reset(app, "dmSearch");
    
    if (!ValueUtil.isNull(vsInitValue))
        app.lookup("dmSearch").setValue("CASE_MNG_NO_VIEW", vsInitValue["CASE_MNG_NO"] + '-' + vsInitValue["CASE_MNG_ODRNO"]);
    
    if (cmbBizYr.getItemByValue(moment().year()))
        cmbBizYr.selectItemByValue(moment().year());
    app.lookup("cmnDaterangePicker").startDate = moment().subtract(1, 'months').format('YYYYMMDD');
    
    // 2.검색조건 컨트롤 갱신
    util.Control.redraw(app, "grpSearch");
    
    // 3.포커스 설정
    app.lookup("cmb2").focus();
    
}

/*
 * 루트 컨테이너에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
//function onBodyKeyup(e) {
//    var group = e.control;
//    
//    if (e.keyCode == cpr.events.KeyCode.ENTER) {
//        onComBtnSearchSearch2();
//    }
//}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e) {
    var comPageIndex1 = e.control;
    doList();
}