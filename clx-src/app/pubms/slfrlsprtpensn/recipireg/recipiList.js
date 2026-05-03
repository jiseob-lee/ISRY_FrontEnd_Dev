/************************************************
 * @파일명 : recipiList.js
 * @프로그램명 :  
 * @작성자 : Gyu.Ha.Baek
 * @작성일자: 2023. 07. 10. 오후 4:13:00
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
    
    // 공통코드의 AUTHRT_SE_CD의 ADDTNG_MNG_VALUE1 값을 보면 지자체 관련 담당자는 모두 U01이므로 해당 값으로 설정
    if(util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD") == "U01"){
        app.lookup("btnSave").visible = true;
        app.lookup("btnSave2").visible = true;
    }else{
        app.lookup("btnSave").visible = false;
        app.lookup("btnSave2").visible = false;
    }
    
    // 목록 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {

        if (pbSuccess) {

            doList();
            
        }
        
    });
    
}

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){
    
    // 버튼권한 처리
    util.Auth.setBtnUseAuth(app, ["btnSave", "btnSave2"], [], [], []);
}

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess){
	    
		if(pbSuccess) {
		    
		    // 그리드 내용이 존재할 경우 첫번째 로우 기본 선택
            if(app.lookup("dsList").getRowCount() > 0){
                util.Grid.selectRow(app, "grdList", 0);
            }else{
                // 상위 그리드에 값이 존재하지 않을 경우, 하위 그리드 초기화
                app.lookup("dsPensnGiveDcsnList").clear();
                app.lookup("dmPage2").reset();
                app.lookup("comGridTitle2").redraw();
            }
            
		}
		
	});
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * "등록" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    // 수급자 등록 팝업 열기
    util.Dialog.open(app, "app/pubms/slfrlsprtpensn/recipireg/recipiReg", "수급자 등록" , 1200, 590, function(e) {
    
        // 팝업에서 반환받은 값으로 기존 로직 호출
        var dialog = e.control;        
        var returnValue = dialog.returnValue;
        
        // 팝업화면에서 일반 닫기가 아닌 파라미터를 받을 경우, 대상자 등록을 누른 것이므로 해당 페이지를 띄워준다.  
        if(returnValue != null){
            util.openMainMenu(app, "app/pubms/casemng/casereg/sheltrInqList", "사례관리 등록", function(){});
        }else{
            doList();    
        }
    
    });
}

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
 * "수당지급결정등록" 버튼(btnSave2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onbtnSave2Click(e){
    var btnSave2 = e.control;
    
    var initValue = {};
    
    // 그리드에 데이터가 있는 경우 선택된 데이터 추가
    if(app.lookup("grdList").getRowCount() > 0){
        initValue.gridRowData = app.lookup("grdList").getSelectedRow().getRowData(),
        initValue.clickType = "NEW"
    }
    
    // 수급자 등록 팝업 열기
    util.Dialog.open(app, "app/pubms/slfrlsprtpensn/recipireg/pensnGiveDcsnReg", "수당지급결정 등록" , 1200, 630, function(e) {
    
        // 팝업에서 반환받은 값으로 기존 로직 호출
        var dialog = e.control;        
        var returnValue = dialog.returnValue;        
    
    }, initValue);
    
}

/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrdListSelectionChange(e){
    var grdList = e.control;
    
    // 수급자관리번호로 해당 대상자만 조회
    var RECIPI_MNG_NO = grdList.getSelectedRow().getValue("RECIPI_MNG_NO");
    var TRPR_INFO_NO = grdList.getSelectedRow().getValue("TRPR_INFO_NO");
    
    if(!ValueUtil.isNull(RECIPI_MNG_NO)){
        app.lookup("dmSearch2").setValue("RECIPI_MNG_NO", RECIPI_MNG_NO);
        app.lookup("dmSearch2").setValue("TRPR_INFO_NO", TRPR_INFO_NO);
        
        // 2번째 그리드 조회
        util.Submit.send(app, "subSelectPensnGiveDcsnList", function(pbSuccess){
            if(pbSuccess) {
    //            console.log("main dsPensnGiveDcsnList ::: ", app.lookup("dsPensnGiveDcsnList").getRowDataRanged());
            }
        });

    }
   
}

/*
 * 그리드에서 dblclick 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 더블 클릭할 때 발생하는 이벤트.
 */
function onGrdListDblclick(e){
    var grdList = e.control;
    
    var initValue = {};
    
    // 그리드에 데이터가 있는 경우 선택된 데이터 추가
    if(app.lookup("grdList").getRowCount() > 0){
        initValue.gridRowData = app.lookup("grdList").getSelectedRow().getRowData()
    }
    
    // 팝업 크기 조절 : 공통코드의 AUTHRT_SE_CD의 ADDTNG_MNG_VALUE1 값을 보면 지자체 관련 담당자는 모두 U01이므로 해당 값으로 설정
    var popupSize = 540;
    if(util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD") == "U01"){
        popupSize = 590;
    }
    
    // 수급자 등록 팝업 열기
    util.Dialog.open(app, "app/pubms/slfrlsprtpensn/recipireg/recipiReg", "수급자 등록" , 1200, popupSize, function(e) {
    
        // 팝업에서 반환받은 값으로 기존 로직 호출
        var dialog = e.control;        
        var returnValue = dialog.returnValue;
        
        // 팝업화면에서 일반 닫기가 아닌 파라미터를 받을 경우, 대상자 등록을 누른 것이므로 해당 페이지를 띄워준다.  
        if(returnValue != null){
            util.openMainMenu(app, "app/pubms/casemng/casereg/sheltrInqList", "사례관리 등록", function(){});
        }else{
            doList();    
        }
    
    }, initValue);
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdList2RowDblclick(e){
    var grdList2 = e.control;
    var initValue = {
        "gridRowData" : app.lookup("grdList").getSelectedRow().getRowData(),
        "clickType" : "DETAIL"
    };
    
    // 팝업 크기 조절 : 공통코드의 AUTHRT_SE_CD의 ADDTNG_MNG_VALUE1 값을 보면 지자체 관련 담당자는 모두 U01이므로 해당 값으로 설정
    var popupSize = 560;
    if(util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD") == "U01"){
        popupSize = 630;
    }
    
    // 수급자 등록 팝업 열기
    util.Dialog.open(app, "app/pubms/slfrlsprtpensn/recipireg/pensnGiveDcsnReg", "수당지급결정" , 1200, popupSize, function(e) {
    
        // 팝업에서 반환받은 값으로 기존 로직 호출
        var dialog = e.control;        
        var returnValue = dialog.returnValue;        
    
    }, initValue);
}


