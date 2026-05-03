/************************************************
 * @파일명 : bbscafeworkList.js
 * @프로그램명 :  
 * @작성자 : KIM MYEONGHEE
 * @작성일자: 2022. 4. 20. 오전 10:41:10
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : KIM MYEONGHEE
 * - 디자인 : lee.sangtek 2022-06-07
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var oUserId3 = "";
//=================================================================================
// [Function]
//================================================================================= 

/**
 * MDI 탭 아이템을 선택합니다.
 * @param {Number} pnItemId 아이템 ID
 */
function selectMdiItem(pnItemId) {
    
    util.Tab.setSelectedTabItemById(app, "mdi", pnItemId);
    console.log(pnItemId);
    if(pnItemId == 1){
        doList();
                
    }
}
exports.selectMdiItem = selectMdiItem;

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
        
//    doList();
    
    util.Submit.send(app, "subOnLoad", function(){
        
        if(app.lookup("dmUser").getValue("oUserRoleCd") == "3"){
            app.lookup("ipbConsttNm").value = app.lookup("dmUser").getValue("oUserNM");
            oUserId3 = app.lookup("dmUser").getValue("oUserId");
            
            console.log("oUserId3 ::::::::::::" + oUserId3);
        }
        
        util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");       
    });
    
}


/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            var count = app.lookup("dsBoardList").getRowDataRanged().length;
            for(var idx = 0; idx < count; idx++){
            	var id = util.DataSet.getValue(app, "dsBoardList", idx, "FRST_RGTR_ID");
            	var nm = util.DataSet.getValue(app, "dsBoardList", idx, "WRTR_NM_ENCPT");
            	var concat = id+"("+nm+")";
            	util.DataSet.setValue(app, "dsBoardList", idx, "WRTR_NM_ENCPT", concat);
            }
//            app.lookup("cmbSctn").selectItem(0);
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/*
 * "등록" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    console.log("c1");
    setDtlType("CREATE");
}

/**
 * 게시글 상세 화면 데이터 전달 및 화면 구성정보 전달
 ** @param {"CREATE" | "READ"} psType 게시글 상세 조회 타입
 */
function setDtlType(psType) {
    var vcEmbDtl = app.lookup("embApp");
    var voDsBoardList = app.lookup("dsBoardList");
    var voDmDtlParam = app.lookup("dmDtlParam");
    
    if (psType == "CREATE") { // 신규
        var name = util.Auth.getUserInfo(app, "USER_NM");
        var id = util.DataMap.getValue(app, "dmLogin", "loginId");
        var today = util.DataMap.getValue(app, "dmLogin", "strToday");
        console.log("id"+id);
        voDmDtlParam.setValue("FRST_RGTR_ID", id);
        voDmDtlParam.setValue("WRTR_NM_ENCPT", name);
        voDmDtlParam.setValue("FRST_REG_DT", today);
//        voDmDtlParam.setValue("FRST_REG_DT", util.DataMap.getValue(app, "dmTime", "strToday"));
    }else if (psType == "READ") {   
        var vnRowIdx = util.Grid.getIndex(app, "grdList");
        voDmDtlParam.setValue("BBSCTT_ESNTAL_NO", voDsBoardList.getValue(vnRowIdx, "BBSCTT_ESNTAL_NO"));
        console.log("BBSCTT_ESNTAL_NO::"+voDsBoardList.getValue(vnRowIdx, "BBSCTT_ESNTAL_NO"));
    }
    // 상세화면의 함수를 호출하여 데이터 전달
    vcEmbDtl.ready(function() {
        var voEmbApp = vcEmbDtl.getEmbeddedAppInstance();
        if (voEmbApp.hasAppMethod("setDtlData")) {
            voEmbApp.callAppMethod("setDtlData", psType, voDmDtlParam.getDatas());
        }
    });
    
    // 게시판 작성 탭 이동
    selectMdiItem(2);
}

/*
 * 그리드에서 dblclick 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 더블 클릭할 때 발생하는 이벤트.
 */
function onGrdListDblclick(e){
    var grdList = e.control;
    
    setDtlType("READ");
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    
    app.lookup("dmSearch").clear();
    doList();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e){
    var btnSearch = e.control;
    
    // 조회 버튼을 클릭한 재조회시 페이지 번호 초기화
    app.lookup("dmPage").setValue("pageNo", 1);
    
    doList();
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndexPagechange(e){
    var comPageIndex = e.control;
    doList();
}
