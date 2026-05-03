/************************************************
 * @파일명 : splymtEnblrMtchngList.js
 * @프로그램명 :  
 * @작성자 : Gyu.Ha.Baek
 * @작성일자: 2023. 07. 26. 오후 15:00:00
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * 2023-07-27 Paging 처리 방식 변경 (강화영 수석 :기존 페이징 방식에 문제 있어서 사용 권유하지않는다고 함, 후속 작업자 참고 바람)
 * [2023-08-30, Gyu.Ha.Baek] PRE 반영
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//=================================================================================
/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    // 조회조건에 EnterKey 활성화
    util.Group.initSearchBox(app, "grpSearch");
    
    // 목록 조회
//    util.Submit.send(app, "subOnload", function(pbSuccess) {
//
//        if (pbSuccess) {

            doList();
            
//        }
        
//    });
    
}

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess){
		if(pbSuccess) {
//		    console.log("result ::: ", app.lookup("dsList").getRowDataRanged())
		    // 그리드 내용이 존재할 경우 첫번째 로우 기본 선택
            if(app.lookup("dsList").getRowCount() > 0){
                util.Grid.selectRow(app, "grdList", 0);
                util.Control.redraw(app, ["btn1"]);
            }
		}
	});
}

//=================================================================================
// [Control Event Function]
//=================================================================================
/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    util.DataMap.reset(app, "dmSearch");
    util.Control.redraw(app, ["grpSearch"]);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e){
    var btnSearch = e.control;
    doList();
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;  
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {            
            util.Msg.notify(app, "INF-M001");
        }
    });
    
}

/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSearchinputAddr3Search(e){
    var searchinputAddr3 = e.control;
    util.Dialog.open(app, "app/pubms/slfrlsprtpensn/popup/ResrceOrganizationView", "수당지급지자체 조회", 1200, 600, function(e) {
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        if(!ValueUtil.isNull(voReturnVal)){
            app.lookup("dmSearch").setValue("PENSN_GIVE_CHG_LCGOV_NM", voReturnVal.getValue("INST_NM")); //담당기관명
            app.lookup("dmSearch").setValue("PENSN_GIVE_CHG_LCGOV_NO", voReturnVal.getValue("INST_NO")); //담당기관번호
            // 긴 텍스트를 툴팁으로 표시
            app.lookup("searchinputAddr3").tooltip = voReturnVal.getValue("INST_NM");
            // 새로고침
            app.lookup("searchinputAddr3").redraw();
        }
    });
    
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSearchinputAddr3Clear(e){
    var searchinputAddr3 = e.control;
    app.lookup("dmSearch").setValue("PENSN_GIVE_CHG_LCGOV_NM", "");
    app.lookup("dmSearch").setValue("PENSN_GIVE_CHG_LCGOV_NO", "");
    app.lookup("searchinputAddr3").tooltip = "";
    // 새로고침
    app.lookup("searchinputAddr3").redraw();
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSearchinputAddr5Search(e){
    var searchinputAddr5 = e.control;    
    util.Dialog.open(app, "app/pubms/slfrlsprtpensn/popup/OrganizationView", "마지막퇴소쉼터 검색", 1200, 600, function(e) {
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        if(!ValueUtil.isNull(voReturnVal)){
            app.lookup("dmSearch").setValue("LASTA_LVNG_SHELTR_NM", voReturnVal.getValue("INST_NM")); // 추천쉼터명
            app.lookup("dmSearch").setValue("LASTA_LVNG_SHELTR_NO", voReturnVal.getValue("INST_NO")); // 추천기관번호
            // 긴 텍스트를 툴팁으로 표시
            app.lookup("searchinputAddr5").tooltip = voReturnVal.getValue("INST_NM");
            // 새로고침
            app.lookup("searchinputAddr5").redraw();
        }
    });
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSearchinputAddr5Clear(e){
    var searchinputAddr5 = e.control;
    app.lookup("dmSearch").setValue("LASTA_LVNG_SHELTR_NM", "");
    app.lookup("dmSearch").setValue("LASTA_LVNG_SHELTR_NO", "");
    // 긴 텍스트를 툴팁으로 표시
    app.lookup("searchinputAddr5").tooltip = voReturnVal.getValue("INST_NM");
    // 새로고침
    app.lookup("searchinputAddr5").redraw();
}

/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSearchinputAddr6Search(e){
    var searchinputAddr6 = e.control;
    util.Dialog.open(app, "app/pubms/slfrlsprtpensn/popup/OrganizationView", "수당추천쉼터 검색", 1200, 600, function(e) {
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        if(!ValueUtil.isNull(voReturnVal)){
            app.lookup("dmSearch").setValue("RCMDTN_SHELTR_NM", voReturnVal.getValue("INST_NM")); // 추천쉼터명
            app.lookup("dmSearch").setValue("RCMDTN_SHELTR_NO", voReturnVal.getValue("INST_NO")); // 추천기관번호
            // 긴 텍스트를 툴팁으로 표시
            app.lookup("searchinputAddr6").tooltip = voReturnVal.getValue("INST_NM");
            // 새로고침
            app.lookup("searchinputAddr6").redraw();
        }
    });
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSearchinputAddr6Clear(e){
    var searchinputAddr6 = e.control;
    app.lookup("dmSearch").setValue("RCMDTN_SHELTR_NM", "");
    app.lookup("dmSearch").setValue("RCMDTN_SHELTR_NO", "");
    // 툴팁 초기화
    app.lookup("searchinputAddr6").tooltip = "";
    // 새로고침
    app.lookup("searchinputAddr6").redraw();
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSearchinputAddr2Click(e){
    var searchinputAddr2 = e.control;
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "담당자 조회", 940, 760, function(e) {
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;            
            app.lookup("dmSearch").setValue("PIC_ENFSN_NM", returnValue.getValue("FLNM"));        //담당자명
            app.lookup("dmSearch").setValue("PIC_ENFSN_NO", returnValue.getValue("MEMBER_NO"));   //담당자번호
            app.lookup("dmSearch").setValue("PIC_INST_NM", returnValue.getValue("INST_NM"));      //담당기관명
            app.lookup("dmSearch").setValue("PIC_INST_NO", returnValue.getValue("INST_NO"));      //담당기관번호            
            app.lookup("dmSearch").setValue("PIC_TELNO", returnValue.getValue("WRD_TELNO"));      //담당자전화번호
            // 새로고침
            app.lookup("searchinputAddr2").redraw();
            
        }
        
    });
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSearchinputAddr2Clear(e){
    var searchinputAddr2 = e.control;
    app.lookup("dmSearch").setValue("PIC_ENFSN_NM", "");
    app.lookup("dmSearch").setValue("PIC_ENFSN_NO", "");
    app.lookup("dmSearch").setValue("PIC_INST_NM", "");
    app.lookup("dmSearch").setValue("PIC_INST_NO", "");
    app.lookup("dmSearch").setValue("PIC_TELNO", "");
    // 새로고침
    app.lookup("searchinputAddr2").redraw();
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var grdList = e.control;
//    console.log("rowData ::: ", app.lookup("grdList").getSelectedRow().getRowData());
    var initValue = {
        "gridRowData" : app.lookup("grdList").getSelectedRow().getRowData()
    };
    util.Dialog.open(app, "app/pubms/slfrlsprtpensn/splymtenblr/splymtEnblrDtlList", "수급가능자 상세조회", 1200, 650, function(evt) {
        // 팝업에서 반환받은 값으로 기존 로직 호출
        var dialog = evt.control;
        var returnValue = dialog.returnValue;
    }, initValue);
}

/*
 * "매칭" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    var initValue = {
        "gridRowData" : app.lookup("grdList").getSelectedRow().getRowData()
    };
    
    util.Dialog.open(app, "app/pubms/slfrlsprtpensn/splymtenblr/splymtMtchngReg", "수급자매칭", 1200, 670, function(evt) {
        // 팝업에서 반환받은 값으로 기존 로직 호출
        var dialog = evt.control;        
        var returnValue = dialog.returnValue;
    }, initValue);
    
}