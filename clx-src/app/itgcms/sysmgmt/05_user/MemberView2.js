/************************************************
 * @파일명 : MemberJoin4.js
 * @프로그램명 :  
 * @작성자 : Lee.Ji.Seob
 * @작성일자: 2022. 3. 29. 오전 9:50:59
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var msCrudType = "READ"; // step에 따른 탭 상태

var mnSelectTabId = 1; //최초 선택된 탭

//=================================================================================
// [Function]
//================================================================================= 


/*
 * 추가정보 텝 컨트롤
 */
function centerEnfsnInfoSet(){
    var bVisible = true;
    var dsCnterEnfsnInfo = app.lookup("dsCnterEnfsnInfo");
    if(dsCnterEnfsnInfo.getRowCount() == 0){ // 추가정보가 없다
        bVisible = false; 
    }
    app.lookup("tab1").getTabItemByID("5").visible = bVisible;
    
    if(bVisible){ // 추가정보가 있다
        for(var i = 0; i < dsCnterEnfsnInfo.getRowCount(); i++){
            var untCd = dsCnterEnfsnInfo.getValue(i, "CNTER_PRECON_UNT_TASKWK_SE_CD"); // 단위업무코드
            var grpId = "grp" + untCd;
            var enfsnInfo = "dmCnterEnfsnInfo" +  untCd; // 종사자정보
            var enfsnCerti = "dsCnterEnfsnCerti" + untCd; // 종사자자격증
            var enfsnYngbgsPrvateCerti = "dsCnterEnfsnYngbgsPrvateCerti" + untCd; // 종사자청소년민간자격증
            var enfsnTrnngEdu = "dsCnterEnfsnTrnngEdu" + untCd; // 종사자전문인력양성교육
            app.lookup(grpId).visible = true;
            app.lookup("dsCnterEnfsnInfo").copyToDataMap(app.lookup(enfsnInfo), i);
            app.lookup("dsCnterEnfsnCerti").copyToDataSet(app.lookup(enfsnCerti), "CNTER_PRECON_UNT_TASKWK_SE_CD == '" + untCd + "'");
            app.lookup("dsCnterEnfsnYngbgsPrvateCerti").copyToDataSet(app.lookup(enfsnYngbgsPrvateCerti), "CNTER_PRECON_UNT_TASKWK_SE_CD == '" + untCd + "'");
            app.lookup("dsCnterEnfsnTrnngEdu").copyToDataSet(app.lookup(enfsnTrnngEdu), "CNTER_PRECON_UNT_TASKWK_SE_CD == '" + untCd + "'");
        }
    }
}


function tabVisible() {
    var unitCd = app.lookup("cmb23").value;
    var orgCd = app.lookup("cmb25").value;
    var findRow = app.lookup("dsOrganization").findFirstRow("INST_NO == '" + orgCd + "'");
    var instTypeSeCd = "";
    if(findRow != null){
        instTypeSeCd = app.lookup("dsOrganization").getValue(findRow.getIndex(), "INST_TYPE_SE_CD");
    }
    var bVisible = false;
    if(unitCd == "U02" || unitCd == "U03" || unitCd == "U04" || unitCd == "U05" || unitCd == "U06"){
        if(instTypeSeCd == "5" || instTypeSeCd == "8"){
            bVisible = true;
        } else {
            bVisible = false;
        }
    } else {
        bVisible = false;
    }
    if(bVisible){
        app.lookup('tab1').getTabItemByID('5').visible = true;
        app.lookup('tab1').getTabItemByID('4').visible = false;
        app.lookup('tab1').getTabItemByID('3').visible = false;
        app.lookup('tab1').getTabItemByID('2').visible = false;
    }else{
        app.lookup('tab1').getTabItemByID('5').visible = false;
        app.lookup('tab1').getTabItemByID('4').visible = true;
        app.lookup('tab1').getTabItemByID('3').visible = true;
        app.lookup('tab1').getTabItemByID('2').visible = true;
    }
    
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb15SelectionChange(e, val) {
    //var cmb15 = e.control;
    
    var cmb15 = app.lookup("cmb23");
    
    var dmListParam = app.lookup("dmListParam");
    dmListParam.setValue("unitSystem", cmb15.value);
    
    util.Submit.send(app, "subUnitSystemOrganization", function(pbSuccess) {
        if (pbSuccess) {

            //var dsOrganization = app.lookup("dsOrganization");
            
            //dsOrganization.clearFilter();
            
            //var insertRow = dsOrganization.insertRow(dsOrganization.getRowCount() == 0 ? 0 : dsOrganization.getRowCount() - 1);
            //var newRowData = {
                //"INST_NO": "0",
                //"INST_NM": "- 해당 사항 없음 -"
            //};
            //insertRow.setRowData(newRowData);
            
            /*
            var dsOrgRegionSido = app.lookup("dsOrgRegionSido");
            var dsOrgRegionSgg = app.lookup("dsOrgRegionSgg");
            var dsOrgRegion = app.lookup("dsOrgRegion");
            
            dsOrgRegionSido.clear();
            dsOrgRegionSgg.clear();
            
            var rowDatas = dsOrgRegion.getRowDataRanged();
            //console.log("rowDatas.length", rowDatas.length);
            var arrTmp = new Array();
            for (var i = 0; i < rowDatas.length; i++) {
                if (arrTmp.indexOf(rowDatas[i]["ENG_CTPV_NM"]) == -1) {
                    var newRowData = {"CTPV_NM": rowDatas[i]["CTPV_NM"], "ENG_CTPV_NM": rowDatas[i]["ENG_CTPV_NM"]};
                    //console.log("newRowData", newRowData);
                    dsOrgRegionSido.pushRowData(newRowData);
                    dsOrgRegionSido.commit();
                    arrTmp.push(rowDatas[i]["ENG_CTPV_NM"]);
                }
            }
            */
    
            //var cmb2 = app.lookup("cmb16");
            //cmb2.value = "";
            //var cmb3 = app.lookup("cmb17");
            //cmb3.value = "";
            var cmb4 = app.lookup("cmb25");
            cmb4.value = val == null ? "" : val;
            //console.log("val", val);
//            if (val != null) {
//                var dmWorker = app.lookup("dmWorker");
//                onCmb18SelectionChange(null, dmWorker.getValue("OGDP_DEPT_CD"));
//            }
            
            util.Control.redraw(app, ["cmb18"]);
        }
    });
    
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
//function onCmb18SelectionChange(e, val) {
//    
//    var cmb18 = app.lookup("cmb25");
//    
//    // 기관을 선택할 때 해당 부서 목록을 가져온다.
//    var dmOrgCode = app.lookup("dmOrg");
//    dmOrgCode.setValue("orgCode", cmb18.value);
//    
//    var dsOrgDept = app.lookup("dsOrgDept");
//            
//    dsOrgDept.clearData();
//    
//    util.Submit.send(app, "subSelectDept", function(pbSuccess) {
//        if (pbSuccess) {
//            var insertRow = dsOrgDept.insertRow(dsOrgDept.getRowCount() == 0 ? 0 : dsOrgDept.getRowCount() - 1);
//            var newRowData = {
//                "INST_CD": cmb18.value,
//                "DEPT_CD": "0",
//                "DEPT_NM": "- 해당 사항 없음 -"
//            };
//            insertRow.setRowData(newRowData);
//            
//            var cmb5 = app.lookup("cmb26");
//            cmb5.value = val == null ? "" : val;
//           
//        }
//    });
//}


//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
	var initValue =  app.getHostProperty("initValue");
       
    var userType = initValue["userType"];
    var userId = initValue["userId"];
    var userNo = initValue["userNo"];
        
    var dmUserInfo = app.lookup("dmUserInfo");
    dmUserInfo.setValue("USER_TYPE", userType);
    
    var act = "";
    
    if (userId != null && userId != "") {
    	dmUserInfo.setValue("USER_ID", userId);
    	act = "subOnload";
    
    } else if (userNo != null && userNo != "") {
    	dmUserInfo.setValue("USER_NO", userNo);
    	act = "subOnloadNo";
    }
    
    //console.log("act", act);
    
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, act, function(pbSuccess) {
		if (pbSuccess) {
			
			if (userType == "WORKER") {
			    			    
			    onCmb15SelectionChange(null, app.lookup("dmWorker").getValue("OGDP_INST_NO"));
			    
			    util.Control.redraw(app, ["grpCont1"]);
			    
			    tabVisible()
			    			    
			    util.Tab.setSelectedTabItemById(app, "mainTab", 1);
			    
			} else if (userType == "INSTITUTE") {
			    
			    util.Control.redraw(app, ["grpCont2"]);
			    
			    util.Tab.setSelectedTabItemById(app, "mainTab", 2);
			    
			} else if (userType == "YOUTH") {
			    
			    var dmMemberInfo = app.lookup("dmMemberInfo");
			    
	        	var dmFullFourteen = app.lookup("dmFullFourteen");
	        	
	        	if ((!ValueUtil.isNull(dmMemberInfo.getValue("STTY_AGT_NM")) || !ValueUtil.isNull(dmMemberInfo.getValue("STTY_AGT_CTTPC_TELNO"))) 
					&& (!ValueUtil.isNull(dmMemberInfo.getValue("RGN_CD")) || !ValueUtil.isNull(dmMemberInfo.getValue("WRD_TELNO")) || !ValueUtil.isNull(dmMemberInfo.getValue("MBL_TELNO")))) {

	        		if (Number(dmFullFourteen.getValue("fullFourteen")) < Number(dmMemberInfo.getValue("BRTH_YMD"))) {
		        		app.lookup("grp95").visible = true;
		        		app.lookup("grp128").visible = false;
		        	} else {
		        		app.lookup("grp95").visible = false;
		        		app.lookup("grp128").visible = true;
		        	}
		        	
		        } else if (!ValueUtil.isNull(dmMemberInfo.getValue("STTY_AGT_NM")) || !ValueUtil.isNull(dmMemberInfo.getValue("STTY_AGT_CTTPC_TELNO"))) {
		        	app.lookup("grp92").visible = true;
		        	app.lookup("grp128").visible = false;
		        
		        } else {
		        	app.lookup("grp95").visible = false;
		        	app.lookup("grp128").visible = true;
		        }
	        	
	        	if (dmMemberInfo.getValue("EML_ADDR") != null && dmMemberInfo.getValue("EML_ADDR") != "") {
		        	var tmpArr = dmMemberInfo.getValue("EML_ADDR").split("@");
		        	app.lookup("ipb107").value = tmpArr[0];
		        	app.lookup("ipb108").value = tmpArr[1];
		        } else {
		        	app.lookup("opt155").value = "";
		        }
		        
		        if (dmMemberInfo.getValue("RGN_CD") != null && dmMemberInfo.getValue("RGN_CD") != "") {
		        	app.lookup("cmb87").value = dmMemberInfo.getValue("RGN_CD").substr(0, 2);
		        	//onCmb12SelectionChange();
		        }
		        
			    util.Control.redraw(app, ["grpCont3"]);
			    
			    util.Tab.setSelectedTabItemById(app, "mainTab", 3);
			    
			} else if (userType == "GUARDIAN") {
			    
			    var dmMemberInfo = app.lookup("dmMemberInfo");
			    
			    if (dmMemberInfo.getValue("EML_ADDR") != null && dmMemberInfo.getValue("EML_ADDR") != "") {
		        	var tmpArr = dmMemberInfo.getValue("EML_ADDR").split("@");
		        	app.lookup("ipb116").value = tmpArr[0];
		        	app.lookup("ipb117").value = tmpArr[1];
		        } else {
		        	app.lookup("opt171").value = "";
		        }
		        
		        if (dmMemberInfo.getValue("RGN_CD") != null && dmMemberInfo.getValue("RGN_CD") != "") {
		        	app.lookup("cmb91").value = dmMemberInfo.getValue("RGN_CD").substr(0, 2);
		        	//onCmb12SelectionChange();
		        }
		        
			    util.Control.redraw(app, ["grpCont4"]);
			    
			    util.Tab.setSelectedTabItemById(app, "mainTab", 4);
			    
			}
			
		    var dmFullFourteen = app.lookup("dmFullFourteen");
		    //console.log("fullFourteen", dmFullFourteen.getValue("fullFourteen"));
		    
            var dsAddrAreaSido = app.lookup("dsAddrAreaSido");
            var dsAddrAreaSgg = app.lookup("dsAddrAreaSgg");
            var dsAddrArea = app.lookup("dsAddrArea");
            
            dsAddrAreaSido.clear();
            dsAddrAreaSgg.clear();
            
            var rowDatas = dsAddrArea.getRowDataRanged();
            //console.log("rowDatas.length", rowDatas.length);
            var arrTmp = new Array();
            for (var i = 0; i < rowDatas.length; i++) {
                if (arrTmp.indexOf(rowDatas[i]["ENG_CTPV_NM"]) == -1) {
                    var newRowData = {"CTPV_NM": rowDatas[i]["CTPV_NM"], "ENG_CTPV_NM": rowDatas[i]["ENG_CTPV_NM"]};
                    //console.log("newRowData", newRowData);
                    dsAddrAreaSido.pushRowData(newRowData);
                    dsAddrAreaSido.commit();
                    arrTmp.push(rowDatas[i]["ENG_CTPV_NM"]);
                }
            }
    
    		/*
    		app.lookup("rdb10").value = "N";  // 학부모 - 정보제공동의 1
    		app.lookup("rdb11").value = "N";  // 학부모 - 정보제공동의 2
    		app.lookup("rdb13").value = "N";  // 청소년 - 정보제공동의 1
    		app.lookup("rdb14").value = "N";  // 청소년 - 정보제공동의 2
    		
    		app.lookup("cmb12").value = "0";  // 청소년 - 거주지역 1
    		app.lookup("cmb15").value = "0";  // 청소년 - 거주지역 2
    		app.lookup("cmb21").value = "0";  // 학부모 - 거주지역 1
    		app.lookup("cmb22").value = "0";  // 학부모 - 거주지역 2
    		
    		//app.lookup("cmb23").value = "0";  // 기관 - 기존 기관 선택
    		app.lookup("cmb24").value = "";  // 기관 - 대표 이메일 주소
    		app.lookup("cmb4").value = "0";  // 기관 - 기관 유형
    		app.lookup("cmb5").value = "0";  // 기관 - 상위 기관
    		app.lookup("cmb7").value = "0";  // 기관 - 서비스 내용
    		app.lookup("cmb8").value = "0";  // 기관 - 주요시행기관
    		app.lookup("cmb9").value = "0";  // 기관 - 시설기관
    		app.lookup("cmb11").value = "0";  // 기관 - 사회복지시설
    		app.lookup("cmb10").value = "0";  // 기관 - 대표직업
    		
    		app.lookup("cmb1").value = "0";  // 종사자 - 역할 구분
    		app.lookup("cmb2").value = "0";  // 종사자 - 자격 구분
    		app.lookup("cmb25").value = "";  // 종사자 - 이메일
    		
    		app.lookup("cmb14").value = "";  // 청소년 - 이메일
    		app.lookup("cmb20").value = "";  // 학부모 - 이메일
    		
    		app.lookup("cmb3").value = "";  // SNS 구분
    		*/
    		            
		}
	});
	    
    util.Submit.send(app, "subSelectEnfsn", function(pbSuccess) {
        if (pbSuccess) {
            centerEnfsnInfoSet();
        }
    });
}

/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrd2SelectionChange(e){
    var grd2 = e.control;
    
    var dsEducation = app.lookup("dsEducation");
    var grd2 = app.lookup("grd2");
    
    var dmEducation = app.lookup("dmEducation");
    dmEducation.build(dsEducation.getRowData(grd2.getSelectedRowIndex()));
    //dsQualification.commit();
    //dsQualification.setRowState(grd3.getSelectedRowIndex(), cpr.data.tabledata.RowState.UPDATED);
    util.Control.redraw(app, ["grp6"]);
    
}

/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrd4SelectionChange(e){
    var grd4 = e.control;
    
    var dsWork = app.lookup("dsWork");
    var grd4 = app.lookup("grd4");
    
    var dmWork = app.lookup("dmWork");
    dmWork.build(dsWork.getRowData(grd4.getSelectedRowIndex()));
    
    util.Control.redraw(app, ["grp10"]);
}

/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrd3SelectionChange(e){
    var grd3 = e.control;
    
    var dsQualification = app.lookup("dsQualification");
    var grd3 = app.lookup("grd3");
    
    var dmQualification = app.lookup("dmQualification");
    dmQualification.build(dsQualification.getRowData(grd3.getSelectedRowIndex()));
    //dsQualification.commit();
    //dsQualification.setRowState(grd3.getSelectedRowIndex(), cpr.data.tabledata.RowState.UPDATED);
    util.Control.redraw(app, ["grp8"]);
    
    //var btn12 = app.lookup("btn12");
    //btn12.value = "저장";
    
    
    var cmnsinglefileupload1 = app.lookup("cmnsinglefileupload1");
    cmnsinglefileupload1.callAppMethod("getFiles");
    
    //var cmnsinglefileview1 = app.lookup("cmnsinglefileupload6");
    //cmnsinglefileview1.callAppMethod("getFiles");
    
}


/*
 * "닫기" 버튼(btnDisagree)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDisagreeClick3(e){
	var btnDisagree = e.control;
	app.close();
}
