/************************************************
 * @파일명 : MemberManageWorker.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 4. 11. 오후 2:29:30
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
 * 데이터 저장
 */
function doSave(){
	
	// 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
	if (!util.Grid.isModified(app, "grdList", "MSG")) return false;
	
	// 그리드 내 컬럼 유효성 체크
	if (!util.validate(app, "grdList")) return false;
	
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
	
	var initValue =  app.getHostProperty("initValue");
    
    var enfsnNo = initValue["ENFSN_NO"];
    
    var dmSearch = app.lookup("dmSearch");
    
    if (enfsnNo != null && enfsnNo != "") {
    	dmSearch.setValue("ENFSN_NO", enfsnNo);
    }
    
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess) {
		if (pbSuccess) {
			
    		//var dmOrgDetail = app.lookup("dmOrgDetail");
            //var comboBox_1 = app.lookup("cmb6");
            var comboBox_1 = app.lookup("cmb28");
            
            var dsAddrArea = app.lookup("dsAddrArea");
            var arr = dsAddrArea.getRowDataRanged();
            //console.log(arr);
            for (var i=0; i < arr.length; i++) {
                //console.log(arr[i]["CTPV_SGG_CD"]);
                comboBox_1.addItem(new cpr.controls.Item(
                    (arr[i]["CTPV_NM"] + (arr[i]["SGG_NM"] != null && arr[i]["SGG_NM"].trim() != "" && arr[i]["SGG_NM"] != "*" ? " - " : "") + (arr[i]["SGG_NM"] == "*" ? "" : arr[i]["SGG_NM"])).trim(), arr[i]["SGG_CD"]
                ));
            }
            
            //if (dmOrgDetail != null && dmOrgDetail.getValue("RGN_CD") != null && dmOrgDetail.getValue("RGN_CD") != "") {
                //comboBox_1.value = dmOrgDetail.getValue("RGN_CD");
            //}
            var dmWorker = app.lookup("dmWorker");
            var email = dmWorker.getValue("EML_ADDR_ENCPT");
            //console.log("email", email);
            if (email.indexOf("@") > -1) {
            	var tmpArr = email.split("@");
            	dmWorker.setValue("EMAIL_ID", tmpArr[0]);
            	dmWorker.setValue("EMAIL_DOMAIN", tmpArr[1]);
            }
            app.lookup("cmb4").value = "";
            
			util.Control.redraw(app, ["grp5"]);
		}
	});
	
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	// 그리드 데이터 변경사항 체크
	if (util.Grid.isModified(app, "grdList", "CRM")) {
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
 * "단위 시스템 입력" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e){
    var btn6 = e.control;
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/UserUnitSystem", "사용자 단위 시스템 입력", 940, 760, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        if (dialog.returnValue != null && dialog.returnValue != "") {
            
            var dsList = app.lookup("dsUnitSystem");
            
            var tmpList = dialog.returnValue.split("&");
            
            for (var i=0; i < tmpList.length; i++) {
                
                var tmpArr = tmpList[i].split("|");
                
                var rowData = {
                    "UNIT_SYSTEM" : tmpArr[0],
                    "ORG" : tmpArr[1],
                    "DEPT" : tmpArr[2],
                    "UNIT_SYSTEM_CD" : tmpArr[3],
                    "ORG_CD" : tmpArr[4],
                    "DEPT_CD" : tmpArr[5]
                };
                
                dsList.addRowData(rowData);
            }
            
            dsList.commit();
        }
    });
    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSearchinputAddrClick(e){
	var searchinputAddr = e.control;
	
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/JusoModal", "도로명 주소 검색", 675, 470, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        //var voRtrnVal = e.returnValue;
        //alert(voRtrnVal);
        //alert(dialog.returnValue);
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            
            var searchinputAddr = app.lookup("searchinputAddr");
            searchinputAddr.value = returnValue.getValue("ROAD_ADDR");
            var ipbAddrDetail = app.lookup("ipbAddrDetail");
            ipbAddrDetail.value = returnValue.getValue("DETAIL_ADDR");
            var ipbZipno = app.lookup("ipbZipno");
            ipbZipno.value = returnValue.getValue("ZIP_NO");
            
            var tmp3 = returnValue.getValue("SI_NM");
            var tmp4 = returnValue.getValue("SGG_NM");
            
            // 지역 구분 코드
            var cmb4 = app.lookup("cmb28");
            var cmb4Items = cmb4.getItems();
            //console.log(cmb4Items);
            //console.log(cmb4Items[0].label);
            //console.log("tmpArr[4]", "'" + tmpArr[4] + "'");
            //console.log("'" + (tmpArr[3] + (tmpArr[4] != null && tmpArr[4].trim() != "" ? " - " : "") + tmpArr[4]).trim() + "'");
            for (var i=0; i < cmb4Items.length; i++) {
                if ((tmp3 + (tmp4 != null && tmp4.trim() != "" ? " - " : "") + tmp4).trim() == cmb4Items[i].label.trim()) {
                    cmb4.value = cmb4Items[i].value;
                    break;
                }
            }
        }
    });
    
}

/*
 * 인풋 박스에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onIpb6Blur(e){
	var ipb6 = e.control;
	setEmail();
}

/*
 * 인풋 박스에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onIpb7Blur(e){
	var ipb7 = e.control;
	setEmail();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange(e){
	var cmb4 = e.control;
	
    var ipb7 = app.lookup("ipb7");
    
    ipb7.value = cmb4.value;
    
    if (cmb4.value == "0") {
        ipb7.value = "";
    }
    
	setEmail();
}

function setEmail() {
	
	var email = app.lookup("ipb6").value + "@" + app.lookup("ipb7").value;
	
	var dmWorker = app.lookup("dmWorker");
	dmWorker.setValue("EML_ADDR_ENCPT", email);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb23SelectionChange(e){
    var cmb23 = e.control;
    
}
