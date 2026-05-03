/************************************************
 * @파일명 : HolidayExcelUpload.js
 * @프로그램명 :  
 * @작성자 : rg2000
 * @작성일자: 2022. 8. 7. 오후 6:06:54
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
	//util.Submit.send(app, "subOnload", function(pbSuccess){
		//if(pbSuccess){
			
		//}
	//});
	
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
 * "저장" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
	var btn3 = e.control;
	
    var dsList = app.lookup("dsList")
    
    var count1 = 0;
    var count2 = 0;
    var count3 = 0;
    
    var datas = dsList.getRowDataRanged();
    
    if (datas.length == 0) {
        util.Msg.alert(app, "저장할 데이터가 없습니다.");
        return;
    }
    
    for (var i=0; i < datas.length; i++) {
    	var data = datas[i];
    	if (data["일정 명칭"] == null || data["일정 명칭"] == "") {
    		count1++;
    	}
    	if (data["시작일"] == null || data["시작일"] == "") {
    		count2++;
    	}
    	if (data["종료일"] == null || data["종료일"] == "") {
    		count3++;
    	}
    }
    
    //console.log("count 1", count1);
    //console.log("count 2", count2);
    //console.log("count 3", count3);
    
    if (count1 > 0) {
    	util.Msg.alert(app, "일정 명칭이 빈 값입니다.");
    	return;
    }
    if (count2 > 0) {
    	util.Msg.alert(app, "시작일이 빈 값입니다.");
    	return;
    }
    if (count3 > 0) {
    	util.Msg.alert(app, "종료일이 빈 값입니다.");
    	return;
    }
    
    util.Submit.send(app, "subCheckDuplicate", function(pbSuccess) {
    	if (pbSuccess) {
    		
		    var dmMessage = app.lookup("dmMessage");
		    
		    //console.log("dmMessage", dmMessage.getDatas());
		    //console.log("msg", "[" + dmMessage.getValue("msg") + "]");
		    
		    if (dmMessage.getValue("msg") == null || dmMessage.getValue("msg") == "") {
		    	
			    util.Submit.send(app, "subSave", function(pbSuccess1) {
			    	if (pbSuccess1) {
			    		util.Msg.alert(app, "저장되었습니다.", null, function(){
							 app.close();
						 });
			    	}
			    });
			    
		    } else {
		    	
		    	var msg = "기존에 등록되어 있는 항목이 있습니다.\n제외하고 등록하시겠습니까?\n\n" + dmMessage.getValue("msg");
		    	
		    	if (confirm(msg)) {
		    		
				    util.Submit.send(app, "subSave", function(pbSuccess1) {
				    	if (pbSuccess1) {
				    		util.Msg.alert(app, "저장되었습니다.", null, function(){
								 app.close();
							 });
				    	}
				    });
			    }
		    }
    	}
    });
    
    //app.getHost().returnValue = dsList;  
    
    //app.close();
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
	var btn8 = e.control;
	app.close();
}

/*
 * "샘플 엑셀파일" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
	var btn1 = e.control;
	
	location.href = "../isry/itgcm/sysmgmt/file/fileDown2.do?filename=휴일 정보.xlsx";
}

/*
 * "저장" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click2(e){
    var btn3 = e.control;
    
    var dsList = app.lookup("dsList")
    
    var flag = true;
    for (var i=0; i < dsList.getRowCount(); i++) {
        
        var rowData = dsList.getRowData(i);
        
        if (rowData["성명"] == null || rowData["성명"].trim() == "") {
            util.Msg.alert(app, "성명은 필수 입력사항입니다.");
            flag = false;
            break;

        } else if (rowData["사용자구분"] == null || rowData["사용자구분"].trim() == "") {
            util.Msg.alert(app, "사용자구분 값은 필수 입력사항입니다.");
            flag = false;
            break;
            
        } else if (rowData["사용자구분"].length > 33) {
            util.Msg.alert(app, "사용자구분 값은 100 byte (한글 33자)를 초과할 수 없습니다.\n- " + rowData["사용자구분"]);
            flag = false;
            break;
        }
        
        if (rowData["휴대전화번호"] != null && rowData["휴대전화번호"].substring(0, 2) == "10") {
            dsList.setValue(i, "휴대전화번호", "0" + rowData["휴대전화번호"]);
        }
    }
    
    if (flag) {
        app.getHost().returnValue = dsList;  
        
        app.close();
    }
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click2(e){
    var btn8 = e.control;
    
    app.close();
}
