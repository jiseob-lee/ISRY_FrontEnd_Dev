/************************************************
 * ExmModal.js
 * Created at 2021. 10. 27. 오후 12:39:09.
 *
 * @author 210616
 ************************************************/

var util = createCommonUtil();

var keyword = "";

/*
 * "주소 검색" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btn2 = e.control;

	var dsSearchResult = app.lookup("dsSearchResult");
	dsSearchResult.clear();
	
	app.lookup("grpData").getLayout().setRowVisible(0, true);
	app.lookup("grpData").getLayout().setRowVisible(1, false);
	
	util.Control.setVisible(app, false, ["btnSave", "btnList"]);
	
	var grd1 = app.lookup("grd1");		
	grd1.noDataMessage = "";
		
	var ipb1 = app.lookup("ipb1");
	keyword = ipb1.value;
	
	if (ipb1.value == null || ipb1.value.trim() == "") {
		return;
	}
	
	if (ipb1.value.trim().length < 2) {
		util.Msg.alert(app, "검색어를 두 자 이상 입력해주시기 바랍니다.");
		return;
	}
	
	if (!checkSearchedWord()) {
		return ;
	}
	
    // 총 검색 건수
    var opt1 = app.lookup("opt1");   
    
    // 페이징
    var comPageIndex1 = app.lookup("comPageIndex1");
    comPageIndex1.style.css({"display" : "inline"});
    
    var dmPage = app.lookup("dmPage");
    dmPage.setValue("pageNo", "1");
    //util.Control.redraw(app, ["comPageIndex1"]);
    
	var dmKeyword = app.lookup("dmKeyword");
	dmKeyword.setValue("keyword", ipb1.value);
	
    util.Submit.send(app, "subJusoSearch", function(pbSuccess){	
	//app.lookup("subJusoSearch").send().then(function () {
		if (pbSuccess) {
			//console.log("success.....");
			//var dmJusoCommon = app.lookup("dmJusoCommon");
			//var dmPage = app.lookup("dmPage");
			
			/*
			dmPage.setValue("totalCount", dmJusoCommon.getValue("totalCount"));
			dmPage.setValue("pageRowCount", dmJusoCommon.getValue("countPerPage"));
			dmPage.setValue("pageNo", dmJusoCommon.getValue("currentPage"));
			*/
			
			//console.log("totalCount", dmJusoCommon.getValue("totalCount"));
			//console.log("countPerPage", dmJusoCommon.getValue("countPerPage"));
			//console.log("currentPage", dmJusoCommon.getValue("currentPage"));
			
			//console.log("totalCount", dmPage.getValue("totalCount"));
			//console.log("pageRowCount", dmPage.getValue("pageRowCount"));
			//console.log("pageNo", dmPage.getValue("pageNo"));
			
			
			var opt1 = app.lookup("opt1");
			opt1.value = "총 " + new Intl.NumberFormat().format(dmPage.getValue("totalCount")) + "건";
			
			util.Control.redraw(app, ["comPageIndex1", "pix1"]);
			
			var jusoDataset = app.lookup("jusoDataset");
			
			var dmJusoCommon = app.lookup("dmJusoCommon");
			
			//console.log("dmJusoCommon", dmJusoCommon);
			//if (dmJusoCommon != null) {
                //console.log("errorCode", dmJusoCommon.getValue("errorCode"));
                //console.log("dmJusoCommon", dmJusoCommon.getDatas());
			//}
			
			if (dmJusoCommon.getValue("errorCode") == "0") {
				
				if (Number(dmPage.getValue("totalCount")) == 0) {
					//alert("검색 결과가 없습니다.");
					//dsSearchResult.
					//var colLayout = grd1.getColumnLayout();
					//console.log("colLayout.detail", colLayout.detail);
					//alert();
					//colLayout.detail[0].colSpan = 6;
					//colLayout.detail[1].colSpan = 0;
					//colLayout.detail[2].colSpan = 0;
					//colLayout.detail = [{cellIndex: 0, rowIndex: 0, colIndex: 0, rowSpan: 1, colSpan: 6}];
					//console.log("colLayout.detail", colLayout.detail);
					//grd1.setColumnLayout(colLayout);
					//grd1.redraw();
					jusoDataset.clear();
					jusoDataset.commit();
					grd1.noDataMessage = "검색된 주소가 없습니다.";
				}
			
			} else {
				
				if (jusoDataset != null) {
					jusoDataset.clear();
					jusoDataset.commit();
				}
				
				grd1.noDataMessage = dmJusoCommon.getValue("errorMessage");
			}
		} else {
			//console.log("error....");
		}
	});
	
	//getAddr();
}

/*
function getAddr() {

	// 적용예 (api 호출 전에 검색어 체크) 	
	if (!checkSearchedWord()) {
		return ;
	}

	var serialized = "currentPage=1&countPerPage=10&resultType=json&confmKey=TESTJUSOGOKR&keyword=" + keyword;
	
	$.ajax({
		 url :"https://www.juso.go.kr/addrlink/addrLinkApiJsonp.do"  //인터넷망
		,type:"post"
		,data: serialized
		,dataType:"jsonp"
		,crossDomain:true
		,success:function(jsonStr) {
			$("#list").html("");
			var errCode = jsonStr.results.common.errorCode;
			var errDesc = jsonStr.results.common.errorMessage;
			if (errCode != "0") {
				alert(errCode + "=" + errDesc);
			} else {
				if (jsonStr != null) {
					makeListJson(jsonStr);
				}
			}
		}
	    ,error: function(xhr,status, error) {
	    	alert("에러발생");
	    }
	});
}
*/

/*
function makeListJson(jsonStr) {
	
	var jusoDataset = app.lookup("jusoDataset");
	
	jusoDataset.clear();
	
	//var htmlStr = "";
	//htmlStr += "<table>";
	$(jsonStr.results.juso).each(function(){

		var insertRow = jusoDataset.addRow();
			
		var newRowData = {
			"roadAddr": this.roadAddr, 
			"roadAddrPart1": this.roadAddrPart1, 
			"roadAddrPart2": this.roadAddrPart2,
			"jibunAddr": this.jibunAddr,
			"engAddr": this.engAddr,
			"zipNo": this.zipNo,
			"admCd": this.admCd,
			"rnMgtSn": this.rnMgtSn,
			"bdMgtSn": this.bdMgtSn,
			"detBdNmList": this.detBdNmList,
			"bdNm": this.bdNm,
			"bdKdcd": this.bdKdcd,
			"siNm": this.siNm,
			"sggNm": this.sggNm,
			"emdNm": this.emdNm,
			"liNm": this.liNm,
			"rn": this.rn,
			"udrtYn": this.udrtYn,
			"buldMnnm": this.buldMnnm,
			"buldSlno": this.buldSlno,
			"mtYn": this.mtYn,
			"lnbrMnnm": this.lnbrMnnm,
			"lnbrSlno": this.lnbrSlno,
			"emdNo": this.emdNo
		};
		
		insertRow.setRowData(newRowData);
		
//		htmlStr += "<tr>";
//		htmlStr += "<td>"+this.roadAddr+"</td>";
//		htmlStr += "<td>"+this.roadAddrPart1+"</td>";
//		htmlStr += "<td>"+this.roadAddrPart2+"</td>";
//		htmlStr += "<td>"+this.jibunAddr+"</td>";
//		htmlStr += "<td>"+this.engAddr+"</td>";
//		htmlStr += "<td>"+this.zipNo+"</td>";
//		htmlStr += "<td>"+this.admCd+"</td>";
//		htmlStr += "<td>"+this.rnMgtSn+"</td>";
//		htmlStr += "<td>"+this.bdMgtSn+"</td>";
//		htmlStr += "<td>"+this.detBdNmList+"</td>";

//		htmlStr += "<td>"+this.bdNm+"</td>";
//		htmlStr += "<td>"+this.bdKdcd+"</td>";
//		htmlStr += "<td>"+this.siNm+"</td>";
//		htmlStr += "<td>"+this.sggNm+"</td>";
//		htmlStr += "<td>"+this.emdNm+"</td>";
//		htmlStr += "<td>"+this.liNm+"</td>";
//		htmlStr += "<td>"+this.rn+"</td>";
//		htmlStr += "<td>"+this.udrtYn+"</td>";
//		htmlStr += "<td>"+this.buldMnnm+"</td>";
//		htmlStr += "<td>"+this.buldSlno+"</td>";
//		htmlStr += "<td>"+this.mtYn+"</td>";
//		htmlStr += "<td>"+this.lnbrMnnm+"</td>";
//		htmlStr += "<td>"+this.lnbrSlno+"</td>";
//		htmlStr += "<td>"+this.emdNo+"</td>";
//		htmlStr += "</tr>";
	});
	//htmlStr += "</table>";
	//$("#list").html(htmlStr);
}
*/

//특수문자, 특정문자열(sql예약어의 앞뒤공백포함) 제거
function checkSearchedWord() {
	if (keyword.length > 0) {
		//특수문자 제거
		var expText = /[%=><]/ ;
		if (expText.test(keyword) == true) {
			util.Msg.alert(app, "특수문자를 입력 할수 없습니다.", null, function(){
				 keyword = keyword.split(expText).join(""); 
			 });
			return false;
		}
		
		//특정문자열(sql예약어의 앞뒤공백포함) 제거
		var sqlArray = new Array(
			//sql 예약어
			"OR", "SELECT", "INSERT", "DELETE", "UPDATE", "CREATE", "DROP", "EXEC",
             		 "UNION",  "FETCH", "DECLARE", "TRUNCATE" 
		);
		
		var regex;
		for (var i=0; i<sqlArray.length; i++) {
			regex = new RegExp(sqlArray[i], "gi");
			
			if (regex.test(keyword)) {
			    util.Msg.alert(app, "\"" + sqlArray[i]+"\"와(과) 같은 특정문자로 검색할 수 없습니다.", null, function(){
					 keyword = keyword.replace(regex, "");
				 });
				return false;
			}
		}
	}
	return true;
}



/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrd1RowDblclick(/* cpr.events.CGridMouseEvent */ e){
	/** 
	 * @type cpr.controls.Grid
	 */
	var grd1 = e.control;
	
	// 현재 선택된 행을 가져옵니다.
	var selectedRow = grd1.getSelectedRow();
	// 선택된 행의 'A'컬럼의 값을 가져옵니다.
	//alert(selectedRow.getValue("roadAddr"));

    // 우편번호
	var ipb2 = app.lookup("ipb2");
    ipb2.value = selectedRow.getValue("zipNo");

    // 도로명 주소
    var ipb4 = app.lookup("ipb4");
    ipb4.value = ValueUtil.unescapeHtml(selectedRow.getValue("roadAddr"));

    // 지번 주소
    var ipb5 = app.lookup("ipb5");
    //console.log(selectedRow.getValue("jibunAddr"));
    //console.log(ValueUtil.unescapeHtml(selectedRow.getValue("jibunAddr")));
    ipb5.value = ValueUtil.unescapeHtml(selectedRow.getValue("jibunAddr"));
    
    // 상세 주소
	var ipb3 = app.lookup("ipb3");
	ipb3.value = "";

	
    app.lookup("grpData").getLayout().setRowVisible(0, false);
    app.lookup("grpData").getLayout().setRowVisible(1, true);
    
    util.Control.setVisible(app, true, ["btnSave", "btnList"]);
    
    app.lookup("ipb3").focus();
}


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

	app.lookup("ipb1").focus();
	
}


/*
 * "주소 입력" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var btn1 = e.control;

    // 도로명 주소
    var ipb4 = app.lookup("ipb4");
    var juso1 = ipb4.value;
    juso1 = juso1.trim();
    
    // 도로명 주소
    var ipb5 = app.lookup("ipb5");
    var jusoJibeon = ipb5.value;
    jusoJibeon = jusoJibeon.trim();
    
	// 상세 주소
	var ipb3 = app.lookup("ipb3");
	var juso2 = ipb3.value;
	juso2 = juso2 == null ? "" : juso2.trim();
	//app.returnValue = "111";

	var grd1 = app.lookup("grd1");
	var selectedRow = grd1.getSelectedRow();
	//alert(selectedRow.getValue("zipNo"));
	
	var dongAddr = selectedRow.getValue("siNm")
	   + (selectedRow.getValue("sggNm") == "" ? "" : " " + selectedRow.getValue("sggNm"))
	   + (selectedRow.getValue("emdNm") == "" ? "" : " " + selectedRow.getValue("emdNm"))
	   + (selectedRow.getValue("liNm") == "" ? "" : " " + selectedRow.getValue("liNm"));
	
	var dmReturn = app.lookup("dmReturn");
	dmReturn.setValue("ROAD_ADDR", juso1);
	dmReturn.setValue("JIBEON_ADDR", jusoJibeon);
	dmReturn.setValue("DETAIL_ADDR", juso2);
	dmReturn.setValue("ZIP_NO", selectedRow.getValue("zipNo"));
	dmReturn.setValue("SI_NM", selectedRow.getValue("siNm"));
	dmReturn.setValue("SGG_NM", selectedRow.getValue("sggNm"));
	
	//dmReturn.setValue("DONG_ADDR", getDongAddr(jusoJibeon));
	dmReturn.setValue("DONG_ADDR", dongAddr);
	
	dmReturn.setValue("ADM_CODE", selectedRow.getValue("admCd"));
	
	//app.getHost().returnValue = juso1+ "|" + juso2 + "|" + selectedRow.getValue("zipNo") 
	   //+ "|" + selectedRow.getValue("siNm") + "|" + selectedRow.getValue("sggNm");
	app.getHost().returnValue = dmReturn;
	
	app.close();
	
	///** @type cpr.controls.SearchInput */
	//var juso = app.getAppProperty("juso");
	//juso.value = "1111";
	
	//var app1 = app.getAppInstance();
	//app.returnValue = "1111";
}

function getDongAddr(jusoJibeon) {
    if (jusoJibeon == null || jusoJibeon == "") {
        return "";
    }
    var arr = [
        "도", "도시", "도시동", "도시면리", "도시읍리", "도시구동",
        "도군", "도군읍", "도군읍리", "도군면", "도군면리", 
        "시구", "시구가", "시구동",
        "시군", "시군면리", "시군읍리",
        "시동", "시읍리", "시면리"
        ];
    var arr2 = [
        "도시가", "도시동", "도시면리", "도시읍리", "도시구동", "도시구가",
        "도군읍리", "도군읍가", "도군면리", "도군면가", 
        "시구가", "시구동",
        "시군면리", "시군읍리", "시군면가", "시군읍가",
        "시동", "시읍리", "시면리", "시가", "시읍가", "시면가"
        ];
    
    var tmpArr = jusoJibeon.split(" ");
    var str = "";
    var str2 = "";
    for (var i=0; i < tmpArr.length; i++) {
        str += tmpArr[i].substr(-1);
        str2 = str2 + " " + tmpArr[i];
        for (var j=0; j < arr2.length; j++) {
            if (str == arr2[j]) {
                return str2.substr(1);
            }
        }
    }
    return "";
}

/*
 * 인풋 박스에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트.
 */
function onIpb1Keydown(/* cpr.events.CKeyboardEvent */ e){
	/** 
	 * @type cpr.controls.InputBox
	 */
	var ipb1 = e.control;
	
	if (e.keyCode == 13) {
		app.lookup("btn2").click();
	}
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
	var comPageIndex1 = e.control;
	
	util.Submit.send(app, "subJusoSearch", function(pbSuccess) {
		if (pbSuccess) {
			
			var dsSearchResult = app.lookup("dsSearchResult");
			var grd1 = app.lookup("grd1");
			
			var dmJusoCommon = app.lookup("dmJusoCommon");
			var dmPage = app.lookup("dmPage");
			
			//console.log("totalCount", dmJusoCommon.getValue("totalCount"));
			//console.log("countPerPage", dmJusoCommon.getValue("countPerPage"));
			//console.log("currentPage", dmJusoCommon.getValue("currentPage"));
			
			//console.log("totalCount", dmPage.getValue("totalCount"));
			//console.log("pageRowCount", dmPage.getValue("pageRowCount"));
			//console.log("pageNo", dmPage.getValue("pageNo"));
			
			
			var opt1 = app.lookup("opt1");
			opt1.value = "총 " + new Intl.NumberFormat().format(dmPage.getValue("totalCount")) + "건";
			
			util.Control.redraw(app, ["comPageIndex1", "pix1"]);

			var dmJusoCommon = app.lookup("dmJusoCommon");
			
			//console.log("errorCode", dmJusoCommon.getValue("errorCode"));
			//console.log("dmJusoCommon", dmJusoCommon.getDatas());
			
			if (dmJusoCommon.getValue("errorCode") == "0") {
							
				if (dsSearchResult.getRowCount() == 0) {
					grd1.noDataMessage = "검색된 주소가 없습니다.";
				}
			
			} else {
				
				var jusoDataset = app.lookup("jusoDataset");
				
				if (jusoDataset != null) {
					jusoDataset.clear();
					jusoDataset.commit();
				}
				
				grd1.noDataMessage = dmJusoCommon.getValue("errorMessage");
			}
		}
	});
}

/*
 * "닫기" 버튼(btn10)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn10Click(e){
    var btn10 = e.control;
    
    app.close();
}

/*
 * "목록" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick(e){
    var btnList = e.control;
    
    app.lookup("ipb3").clear();
    
    var voGrpDateLot = app.lookup("grpData").getLayout();
    voGrpDateLot.setRowVisible(0, true);
    voGrpDateLot.setRowVisible(1, false);
    
    util.Control.setVisible(app, false, ["btnSave", "btnList"]);
}

/*
 * 인풋 박스에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb3Keydown(e){
    var ipb3 = e.control;
    
    if (e.keyCode == 13) {
        app.lookup("btnSave").click();
    }
}
