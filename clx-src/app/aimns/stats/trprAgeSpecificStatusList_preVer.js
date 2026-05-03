/************************************************
 * @파일명 : test.js
 * @프로그램명 :  
 * @작성자 : Lee.Sung.Woo
 * @작성일자: 2022. 5. 18. 오후 3:36:01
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
function doList(psStatus) {
    //app.lookup("dmSearch").setValue("INST_NO", util.Auth.getUserInfo(app,"INST_NO"));
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        
        app.lookup("cmb1").focus();
        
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

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
onComBtnSearch1Clear(e);
            //            doList();
        }
    });
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
    
    //	// 그리드 데이터 변경사항 체크
    //	if (util.Grid.isModified(app, "grdId", "CRM")) {
    //		return false;
    //	}
    //	
    //	// 조회조건 유효성 체크
    //	if(!util.validate(app, "grpSearch")) return false;
    //	
    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    
    util.DataMap.reset(app, "dmSearch");
    
    app.lookup("cmb1").focus();
    
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e) {
    var comBtnSearch1 = e.control;
    var cmbBizYr = app.lookup("cmb1");
    if (ValueUtil.isNull(cmbBizYr.getItemByValue(moment().year())))
        cmbBizYr.selectItem(0);
    else
        cmbBizYr.selectItemByValue(moment().year());
    app.lookup("cmb1").focus();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e) {
    var comBtnSearch1 = e.control;
    var cmb1 = app.lookup("cmb1").value
    if (cmb1 == '') {
        util.Msg.alert(app, "WRN-M001", "사업연도");
        return false;
    }
    doList();
}