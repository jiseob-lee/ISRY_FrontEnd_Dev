/************************************************
 * @파일명 : MyAuthrtAplyList.js
 * @프로그램명 :  
 * @작성자 : Myeong.Jae.Cheol
 * @작성일자: 2023. 3. 3. 오전 11:03:56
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

/**
 * 목록 데이터 조회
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
            
            // 화면 재갱신 처리
            app.lookup("grpData").redraw();
        }
    });
}
 
/**
 * 상세 팝업 호출
 * 
 * @param {String} psGridId - 그리드 ID
 * @param {String} psDataSetId - 데이터셋 ID
 */
function openDetailPopup(psGridId, psDataSetId){

    var appId = "app/itgcms/sysmgmt/03_rights/RightsApprovalDetail";
    
    // 선택된 그리드 로우 인덱스 조회
    var vnSelectedIdx = util.Grid.getIndex(app, psGridId);
    
    /** @type cpr.data.DataSet */
    var voDsList = app.lookup(psDataSetId);
    var voSelectedRow = voDsList.getRow(vnSelectedIdx);
    
    // 승인 상태에 따른 mode 설정
    var vsType = "READ";    // 사용자가 현황을 보는거는 읽기 모드로 설정
    var vbIsAdmin = false;  // 관리자 유무 설정
    
    //팝업 호출 파라메터
    var initValue = {
        "type"    : vsType,
        "isAdmin" : vbIsAdmin,
        "aplySn" : voSelectedRow.getValue("APLY_SN"), 
        "userId" : voSelectedRow.getValue("USER_ID")
    };
    
    util.Dialog.open(app, appId, "권한 승인 요청 상세", 900, 735, function(/*cpr.events.CUIEvent*/ e){
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */        
        if(!ValueUtil.isNull(returnValue)){
            var reloadYn = returnValue.reload;
            if (reloadYn != undefined) {
                // 권한 승인 목록 재조회
                doList();
            }
        }
               
    }, initValue);  
}


/**
 * MDI 탭 아이템을 선택합니다.
 * @param {Number} pnItemId 아이템 ID
 */
function selectMdiItem(pnItemId) {
    
    if (pnItemId == 1) {
        app.lookup("grpFltBtns").visible = true;
        doList();
    } else {
        app.lookup("grpFltBtns").visible = false;
    }
    
    util.Tab.setSelectedTabItemById(app, "mdi", pnItemId);
        
}
exports.selectMdiItem = selectMdiItem;

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    // "clear" 강제 이벤트 발생 ('comBtnSearch')
    util.Control.dispatchEvent(app, "comBtnSearch", "clear");
    
    // 세션에서 사용자아이디 조회
    var vsUserId = util.Auth.getUserInfo(app, "USER_ID");
    
    var vsGroupAuthrtSeCd = util.Auth.getUserInfo(app, "GROUP_AUTHRT_SE_CD");
    var vsInstTypeDiv = vsGroupAuthrtSeCd.charAt(0);
    var vsRoleDiv = vsGroupAuthrtSeCd.charAt(1);
    
    // 2023.03.16 - (임시) 시스템총괄관리자 진입 방지
    if (vsInstTypeDiv == "1" || vsInstTypeDiv == "2") {
        // 여성가족부 또는 중앙관리기관
        if (vsRoleDiv == "0") {
            var message = "현재 사용자는 시스템총괄관리자 권한을 가지고 있으므로\n권한 신청에 접근할 수 없습니다.";
            util.Msg.alert(app, message, null, function() {
                app.getRootAppInstance().callAppMethod("closeSelectMdiItem", null);
            }, "권한 신청");
            return;
        }
    }
    
    // 조회 기간(From ~ To) 설정
//    util.DataMap.setValue(app, "dmSearch", "START_DATE", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
//    util.DataMap.setValue(app, "dmSearch", "END_DATE", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);    
    
    // 화면 구성시 필요한 데이터 조회 (공통 서비스 호출)
    util.Submit.send(app, "subOnload", function(pbSuccess){
        if(pbSuccess){
            
            // 검색조건값 설정
            util.DataMap.setValue(app, "dmSearch", "USER_ID", vsUserId);
            
            // 권한 승인 목록 조회
            doList();
        }
    });
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchClick(/* cpr.events.CUIEvent */ e){
    
    // 그리드 데이터 변경사항 체크
//  if (util.Grid.isModified(app, "grdId", "CRM")) {
//      return false;
//  }
    
    // 조회조건 유효성 체크
    if(!util.validate(app, "grpSearch")) return false;
    
    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
        
    // 검색조건 데이터 초기화
    util.DataMap.reset(app, "dmSearch");
    
    // 조회 기간(From ~ To) 설정
//    util.DataMap.setValue(app, "dmSearch", "START_DATE", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
//    util.DataMap.setValue(app, "dmSearch", "END_DATE", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);    
    
    app.lookup("grpSearch").redraw();
}

/*
 * 그리드에서 dblclick 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 더블 클릭할 때 발생하는 이벤트.
 */
function onGrdListDblclick(e){
    var grdList = e.control;
    
    // 권한 승인 팝업 호출
    openDetailPopup("grdList", "dsList");
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    
    console.log("=== onComPageIndex1Pagechange");
    
    /**
     * @type cpr.data.DataMap
     */
    var pageInfo = comPageIndex1.getAppProperty("pageInfo");
    console.log(pageInfo.getDatas());
    
    var pageRowCount = util.DataMap.getValue(app, "dmPageInfo", "pageRowCount");
    console.log(pageRowCount);
    
    // 권한 신청 목록 조회
    doList();
}

/*
 * "권한신청" 버튼(btnAply)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAplyClick(e){
    var btnAply = e.control;
    
    selectMdiItem(2);
}
