/************************************************
 * @파일명 : AdminIP.js
 * @프로그램명 :  
 * @작성자 : Song.Young.Il
 * @작성일자: 2022. 8. 2. 오후 12:49:08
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

    util.Grid.setFindRowCondition(app, "grdList", null);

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
		}
	});
}

/**
 * 데이터 저장
 */
function doSave(){
	
	// 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
	if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
	
	// 그리드 내 컬럼 유효성 체크
	if (!util.validate(app, "grdId")) return false;
	
	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
		if(pbSuccess){
			doList("save");
		}
	});
}

/**
 * 상세 팝업 호출
 */
function openDetailPopup(){
    
    util.Dialog.open(app, "appId", "appTitle" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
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
            
        }
              
    }, initValue);   
}
//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess) {
		if (pbSuccess) {
			
		}
	});
	
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	// 그리드 데이터 변경사항 체크
	if (util.Grid.isModified(app, "grdId", "CRM")) {
		return false;
	}
	
	// 조회조건 유효성 체크
	if(!util.validate(app, "grpSearch")) return false;
	
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	util.DataMap.reset(app, "dmSearch");
}


/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid1Insert2(e){
    var comBtnGrid1 = e.control;
    
    var dsList = app.lookup("dsList");
    var row = dsList.insertRow(0, false);
    var rowData = {
        IP1 : "",
        IP2 : "",
        IP3 : "",
        IP4 : "",
        IP_NO : 0,
        USE_YN : "Y",
        DOT : "."
    };
    row.setRowData(rowData);
    
}

/*
 * 사용자 정의 컨트롤에서 save 이벤트 발생 시 호출.
 * 저장 클릭 이벤트
 */
function onComBtnGrid1Save(e){
	var comBtnGrid1 = e.control;
	
	var dsList = app.lookup("dsList");
	
    var dataView_1 = new cpr.data.DataView("dv1", dsList);
    dataView_1.parseData({
        //"sortCondition": "A",
        "filterCondition": "getStateString() == 'I' || getStateString() == 'U'"
    });
    
    if (dataView_1 != null && dataView_1.getRowCount() > 0) {

        for (var i=0; i < dataView_1.getRowCount(); i++) {
            var ip1 = dataView_1.getValue(i, "IP1");
            var ip2 = dataView_1.getValue(i, "IP2");
            var ip3 = dataView_1.getValue(i, "IP3");
            var ip4 = dataView_1.getValue(i, "IP4");
            if (ValueUtil.isNull(ip1) || ValueUtil.isNull(ip2) 
                || ValueUtil.isNull(ip3) || ValueUtil.isNull(ip4)) {
                util.Msg.alert(app, "아이피 값을 입력해주시기 바랍니다.");
                return;
            }
            if ((ip2 == "*" && (ip3 != "*" || ip4 != "*")) || (ip3 == "*" && (ip4 != "*"))) {
                util.Msg.alert(app, "* 는 끝부터 채워져야 합니다.");
                return;
            }
        }

        for (var i=0; i < dataView_1.getRowCount(); i++) {
            var ipStr = dataView_1.getValue(i, "IP_STR");
            var cnt = dsList.getConditionalRowCount("IP_STR == '" + ipStr + "'");
            if (cnt > 1) {
                util.Msg.alert(app, ipStr + "\n아이피가 중복됩니다.");
                return;
            }
        }
    }
    
	util.Submit.send(app, "subSave", function(pbSuccess) {
		if (pbSuccess) {
			doList("save");
		}
	});
}

/*
 * 사용자 정의 컨트롤에서 delete 이벤트 발생 시 호출.
 * 삭제 클릭 이벤트
 */
function onComBtnGrid1Delete(e){
	var comBtnGrid1 = e.control;
	
	var grdList = app.lookup("grdList");
	var idx = grdList.getSelectedRowIndex();
	
	var dsList = app.lookup("dsList");
	dsList.deleteRow(idx);
}

/*
 * 사용자 정의 컨트롤에서 restore 이벤트 발생 시 호출.
 * 취소 클릭 이벤트
 */
function onComBtnGrid1Restore(e){
	var comBtnGrid1 = e.control;
	var dsList = app.lookup("dsList");
	dsList.revert();
}

/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpb3ValueChange(e){
    var ipb3 = e.control;
    checkIpValue(ipb3);
}

/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpb4ValueChange(e){
    var ipb4 = e.control;
    checkIpValue(ipb4);
}

/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpb5ValueChange(e){
    var ipb5 = e.control;
    checkIpValue(ipb5);
}

/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpb6ValueChange(e){
    var ipb6 = e.control;
    checkIpValue(ipb6);
}

function checkIpValue(ctrl) {
    
    var val = ctrl.value;
    
    if (val != "*" && (Number(val) < 0 || Number(val) > 255)) {
        util.Msg.alert(app, "0~255 사이의 아이피 값을 입력해주시기 바랍니다.", null, function(){
            ctrl.value = "";
        });
    }
}